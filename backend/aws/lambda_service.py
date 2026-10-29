import boto3
from botocore.exceptions import ClientError


class LambdaService:

    def __init__(self, region="ap-south-1"):

        self.lambda_client = boto3.client(
            "lambda",
            region_name=region
        )

    def get_functions(self):

        try:

            response = self.lambda_client.list_functions()

            functions = []

            for function in response.get("Functions", []):

                functions.append({

                    "name": function.get(
                        "FunctionName"
                    ),

                    "runtime": function.get(
                        "Runtime"
                    ),

                    "memory": function.get(
                        "MemorySize"
                    ),

                    "timeout": function.get(
                        "Timeout"
                    ),

                    "handler": function.get(
                        "Handler"
                    ),

                    "description": function.get(
                        "Description"
                    ),

                    "state": function.get(
                        "State"
                    ),

                    "last_modified": function.get(
                        "LastModified"
                    ),

                    "arn": function.get(
                        "FunctionArn"
                    )
                })

            return functions

        except ClientError as e:

            print(
                f"Lambda Error: {e}"
            )

            return []