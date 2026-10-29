from flask import Blueprint, jsonify
from aws.lambda_service import LambdaService


lambda_bp = Blueprint(
    "lambda",
    __name__
)

lambda_service = LambdaService()


@lambda_bp.route(
    "/api/lambda",
    methods=["GET"]
)
def get_lambda_functions():

    try:

        functions = (
            lambda_service.get_functions()
        )

        return jsonify(functions)

    except Exception as e:

        return jsonify({

            "error":
                "Unable to retrieve Lambda functions",

            "message":
                str(e)

        }), 500