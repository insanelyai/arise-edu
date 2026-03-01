from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import tempfile
import shutil
import subprocess
import uuid
from datetime import datetime
import requests
from pathlib import Path

app = Flask(__name__)
CORS(app)

OUTPUT_DIR = Path("/var/www/visualizer/outputs")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

CLEANUP_AFTER_HOURS = 24

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

ANIMATION_EXAMPLES = {
    "simple": '''
class SimpleAnimation(Scene):
    def construct(self):
        circle = Circle(color=YELLOW)
        square = Square(color=BLUE)
        title = Text("Basic Shapes", color=WHITE).to_edge(UP)
        self.play(Write(title))
        self.play(Create(circle))
        self.play(Transform(circle, square))
        self.wait()''',
    "graph": '''
class GraphAnimation(Scene):
    def construct(self):
        axes = Axes(
            x_range=[-3, 3],
            y_range=[-2, 2],
            axis_config={"color": BLUE}
        )
        graph = axes.plot(lambda x: x**2/2, color=YELLOW)
        title = Text("Quadratic Function", color=WHITE).to_edge(UP)
        self.play(Create(axes))
        self.play(Write(title))
        self.play(Create(graph))
        self.wait()'''
}

def generate_manim_code(prompt):
    if not OPENAI_API_KEY:
        raise ValueError("OPENAI_API_KEY environment variable is required")
    
    # Use OpenAI API with requests directly
    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": "gpt-4o-mini",
        "messages": [
            {
                "role": "system",
                "content": f'''You are a Manim expert. Generate SIMPLE and RELIABLE animation code. Follow these rules strictly:

1. Keep animations under 5 steps
2. Use only basic shapes and transformations
3. Include only essential elements
4. Use simple colors (YELLOW, BLUE, WHITE)
5. Keep animations short (under 10 seconds)
6. Use basic Text and MathTex only when necessary
7. Focus on one concept at a time
8. Always use proper Python syntax with matching parentheses
9. For mathematical expressions, use proper numpy syntax
10. Keep mathematical expressions simple and avoid complex nested operations

Example of a good simple animation:

```python
{ANIMATION_EXAMPLES["simple"]}
```

Example of a graph animation:

```python
{ANIMATION_EXAMPLES["graph"]}
```

Generate similar SIMPLE code for: {prompt}'''
            },
            {
                "role": "user",
                "content": f"Create a simple Manim animation for: {prompt}. Keep it basic and reliable. Use proper Python syntax with matching parentheses."
            }
        ],
        "temperature": 0.3,
        "max_tokens": 1000
    }
    
    response = requests.post("https://api.openai.com/v1/chat/completions", headers=headers, json=payload)
    response.raise_for_status()
    data = response.json()
    content = data["choices"][0]["message"]["content"]
    
    code_match = None
    if "```python" in content:
        start = content.find("```python") + 9
        end = content.find("```", start)
        code_match = content[start:end].strip()
    elif "```" in content:
        start = content.find("```") + 3
        end = content.find("```", start)
        code_match = content[start:end].strip()
    
    if not code_match:
        raise ValueError("No code found in API response")
    
    class_name = "Scene"
    if "class " in code_match:
        import re
        match = re.search(r'class\s+(\w+)', code_match)
        if match:
            class_name = match.group(1)
    
    full_code = f'''
from manim import *
import numpy as np

config.background_color = "#000000"
config.pixel_height = 720
config.pixel_width = 1280
config.frame_rate = 30

{code_match}

if __name__ == "__main__":
    scene = {class_name}()
    scene.render()
'''
    
    return full_code

def cleanup_old_files():
    now = datetime.now()
    for file_path in OUTPUT_DIR.glob("*.mp4"):
        age_hours = (now - datetime.fromtimestamp(file_path.stat().st_mtime)).total_seconds() / 3600
        if age_hours > CLEANUP_AFTER_HOURS:
            file_path.unlink()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

@app.route('/generate-animation', methods=['POST'])
def generate_animation():
    try:
        data = request.get_json()
        prompt = data.get('prompt')
        
        if not prompt:
            return jsonify({"error": "Prompt is required"}), 400
        
        cleanup_old_files()
        
        video_id = str(uuid.uuid4())
        temp_dir = tempfile.mkdtemp()
        
        try:
            manim_code = generate_manim_code(prompt)
            
            script_path = os.path.join(temp_dir, 'animation.py')
            with open(script_path, 'w') as f:
                f.write(manim_code)
            
            media_dir = os.path.join(temp_dir, 'media')
            os.makedirs(media_dir, exist_ok=True)
            
            result = subprocess.run(
                ['manim', '-qm', '--media_dir', media_dir, script_path],
                capture_output=True,
                text=True,
                timeout=120
            )
            
            if result.returncode != 0:
                return jsonify({
                    "error": "Animation generation failed",
                    "details": result.stderr
                }), 500
            
            video_file = None
            for root, dirs, files in os.walk(media_dir):
                for file in files:
                    if file.endswith('.mp4'):
                        video_file = os.path.join(root, file)
                        break
                if video_file:
                    break
            
            if not video_file:
                return jsonify({"error": "Video file not generated"}), 500
            
            output_path = OUTPUT_DIR / f"{video_id}.mp4"
            shutil.copy(video_file, output_path)
            
            duration_result = subprocess.run(
                ['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                 '-of', 'default=noprint_wrappers=1:nokey=1', str(output_path)],
                capture_output=True,
                text=True
            )
            
            duration = float(duration_result.stdout.strip()) if duration_result.returncode == 0 else 0
            
            return jsonify({
                "videoId": video_id,
                "duration": duration,
                "message": f"Animation created successfully ({duration:.1f} seconds)"
            })
            
        finally:
            shutil.rmtree(temp_dir, ignore_errors=True)
            
    except subprocess.TimeoutExpired:
        return jsonify({"error": "Animation generation timed out"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/video/<video_id>', methods=['GET'])
def get_video(video_id):
    video_path = OUTPUT_DIR / f"{video_id}.mp4"
    
    if not video_path.exists():
        return jsonify({"error": "Video not found"}), 404
    
    return send_file(str(video_path), mimetype='video/mp4')

@app.route('/cleanup', methods=['POST'])
def manual_cleanup():
    cleanup_old_files()
    return jsonify({"message": "Cleanup completed"})

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
