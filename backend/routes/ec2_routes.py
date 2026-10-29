from flask import Blueprint, jsonify
from aws.ec2 import EC2Service

ec2_bp = Blueprint("ec2", __name__)

ec2_service = EC2Service()


@ec2_bp.route("/api/ec2", methods=["GET"])
def get_ec2():
    return jsonify(ec2_service.get_instances())