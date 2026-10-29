import boto3
from botocore.exceptions import ClientError


class S3Service:
    def __init__(self, region="ap-south-1"):
        self.s3 = boto3.client("s3", region_name=region)

    def get_buckets(self):
        try:
            response = self.s3.list_buckets()

            buckets = []

            for bucket in response["Buckets"]:

                bucket_name = bucket["Name"]

                # Get bucket region
                location = self.s3.get_bucket_location(Bucket=bucket_name)
                region = location["LocationConstraint"]

                if region is None:
                    region = "us-east-1"

                # Count objects
                object_count = 0
                try:
                    objects = self.s3.list_objects_v2(Bucket=bucket_name)

                    if "Contents" in objects:
                        object_count = len(objects["Contents"])

                except:
                    pass

                buckets.append({
                    "bucket_name": bucket_name,
                    "region": region,
                    "creation_date": str(bucket["CreationDate"]),
                    "objects": object_count
                })

            return buckets

        except ClientError as e:
            print(e)
            return []


if __name__ == "__main__":
    service = S3Service()

    for bucket in service.get_buckets():
        print(bucket)