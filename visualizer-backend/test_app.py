from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import requests

app = Flask(__name__)
CORS(app)

def generate_manim_code(prompt):
    # Test with a simple hardcoded response first
    return '''
from manim import *
import numpy as np

config.background_color = "#000000"
config.pixel_height = 720
config.pixel_width = 1280
config.frame_rate = 30

class TestAnimation(Scene):
    def construct(self):
        circle = Circle(color=YELLOW)
        title = Text("Test Animation", color=WHITE).to_edge(UP)
        self.play(Write(title))
        self.play(Create(circle))
        self.wait()

if __name__ == "__main__":
    scene = TestAnimation()
    scene.render()
'''

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "Local test server running"})

@app.route('/generate-animation', methods=['POST'])
def generate_animation():
    try:
        data = request.get_json()
        prompt = data.get('prompt')
        
        if not prompt:
            return jsonify({"error": "Prompt is required"}), 400
        
        print(f"Received prompt: {prompt}")
        
        # Generate code (hardcoded for testing)
        manim_code = generate_manim_code(prompt)
        
        # For local testing, just return success without actually running Manim
        return jsonify({
            "videoId": "test-video-123",
            "duration": 5.0,
            "message": "Test animation generated successfully (local test)",
            "code": manim_code
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting local test server...")
    print("Test endpoints:")
    print("- GET  http://localhost:5000/health")
    print("- POST http://localhost:5000/generate-animation")
    app.run(host='0.0.0.0', port=5000, debug=True)
