import boto3


class AlarmService:

    def __init__(self, region="ap-south-1"):
        self.cloudwatch = boto3.client(
            "cloudwatch",
            region_name=region
        )

    def get_alarms(self):

        response = self.cloudwatch.describe_alarms()

        alarms = []

        for alarm in response["MetricAlarms"]:

            alarms.append({
                "alarm_name": alarm["AlarmName"],
                "state": alarm["StateValue"],
                "reason": alarm["StateReason"]
            })

        return alarms