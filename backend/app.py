from flask import Flask, jsonify
from flask_cors import CORS

# Import Blueprints

from routes.ec2_routes import ec2_bp
from routes.s3_routes import s3_bp
from routes.rds_routes import rds_bp
from routes.rds_metrics_routes import rds_metrics_bp
from routes.lambda_routes import lambda_bp
from routes.lambda_metrics_routes import lambda_metrics_bp
from routes.cloudwatch_routes import cloudwatch_bp
from routes.dashboard_routes import dashboard_bp
from routes.health_routes import health_bp
from routes.alarm_routes import alarm_bp


# =========================================================
# CREATE FLASK APPLICATION
# =========================================================

app = Flask(__name__)


# =========================================================
# ENABLE CORS
# Allows frontend (localhost:5500) to communicate
# with backend (localhost:5000)
# =========================================================

CORS(app)


# =========================================================
# REGISTER BLUEPRINTS
# =========================================================

app.register_blueprint(ec2_bp)
app.register_blueprint(s3_bp)

app.register_blueprint(rds_bp)
app.register_blueprint(rds_metrics_bp)

app.register_blueprint(lambda_bp)
app.register_blueprint(lambda_metrics_bp)

app.register_blueprint(cloudwatch_bp)

app.register_blueprint(dashboard_bp)

app.register_blueprint(health_bp)

app.register_blueprint(alarm_bp)


# =========================================================
# HOME / API STATUS
# =========================================================

@app.route("/")
def home():

    return jsonify({

        "project": "CloudMonitor Pro",

        "version": "1.0.0",

        "status": "Running",

        "message": "Cloud Resource Monitoring and Alerting System",

        "available_endpoints": [

            "/api/dashboard",

            "/api/ec2",

            "/api/s3",

            "/api/rds",

            "/api/rds/metrics",

            "/api/lambda",

            "/api/lambda/metrics",

            "/api/cpu/<instance_id>",

            "/health"

        ]

    })


# =========================================================
# RUN APPLICATION
# =========================================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )