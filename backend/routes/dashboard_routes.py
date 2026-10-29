from flask import Blueprint, jsonify
from services.dashboard_service import DashboardService

dashboard_bp = Blueprint("dashboard", __name__)

dashboard_service = DashboardService()


@dashboard_bp.route("/api/dashboard", methods=["GET"])
def dashboard():
    return jsonify(
        dashboard_service.get_dashboard_data()
    )