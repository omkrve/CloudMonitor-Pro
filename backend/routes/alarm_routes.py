from flask import Blueprint, jsonify
from aws.alarms import AlarmService

alarm_bp = Blueprint("alarms", __name__)

service = AlarmService()


@alarm_bp.route("/api/alarms")
def alarms():
    return jsonify(
        service.get_alarms()
    )