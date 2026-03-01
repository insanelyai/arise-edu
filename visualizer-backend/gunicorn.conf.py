import os

bind = f"0.0.0.0:{os.getenv('PORT', '5000')}"
workers = 2
worker_class = "sync"
timeout = 300
keepalive = 5
errorlog = "/var/log/visualizer/error.log"
accesslog = "/var/log/visualizer/access.log"
loglevel = "info"
