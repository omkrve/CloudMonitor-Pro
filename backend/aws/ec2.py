import boto3
from botocore.exceptions import ClientError


class EC2Service:
    def __init__(self, region="ap-south-1"):
        self.ec2 = boto3.client("ec2", region_name=region)

    def get_instances(self):
        try:
            response = self.ec2.describe_instances()

            instances = []

            for reservation in response["Reservations"]:
                for instance in reservation["Instances"]:

                    # Get Name tag
                    name = "N/A"
                    if "Tags" in instance:
                        for tag in instance["Tags"]:
                            if tag["Key"] == "Name":
                                name = tag["Value"]

                    instances.append({
                        "instance_id": instance["InstanceId"],
                        "name": name,
                        "state": instance["State"]["Name"],
                        "instance_type": instance["InstanceType"],
                        "public_ip": instance.get("PublicIpAddress", "N/A"),
                        "private_ip": instance.get("PrivateIpAddress", "N/A"),
                        "availability_zone": instance["Placement"]["AvailabilityZone"],
                        "launch_time": str(instance["LaunchTime"])
                    })

            return instances

        except ClientError as e:
            print(e)
            return []


if __name__ == "__main__":
    service = EC2Service()

    data = service.get_instances()

    for instance in data:
        print(instance)