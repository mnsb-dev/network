from django.db import models
from django.contrib.auth.models import AbstractUser, User
# Create your models here.

class NetworkUser(models.Model):
    username = models.CharField(max_length=30)
    profile = models.CharField(max_length=100)
    image = models.URLField()
    followers = models.IntegerField(default=0)
    followings = models.IntegerField(default=0)
    posts = models.IntegerField(default=0)

    class Meta:
        app_label = 'network'

    def __str__(self):
        return f"{self.id} {self.username} has {self.followers} {self.followings} and {self.posts} posts"

    def serialize(self):
        return {
            "id": self.id,
            "username": self.username,
            "profile": self.profile,
            "image": self.image,
            "followers": self.followers,
            "following": self.followings,
            "posts": self.posts
        }



class Posts(models.Model):
    poster = models.CharField(max_length=30)
    image = models.URLField(default="https://az-pe.com/wp-content/uploads/2018/05/blank-profile-picture-973460_960_720-200x200.png")
    post = models.CharField(max_length=1000)
    timestamp = models.DateTimeField(auto_now_add=True)
    total_likes = models.IntegerField(default=0)

    class Meta:
        app_label = 'network'

    def __str__(self):
        return f"{self.id} {self.poster} {self.image} {self.post} {self.timestamp} {self.total_likes}"

    def serialize(self):
        return {
            "id": self.id,
            "poster": self.poster,
            "image": self.image,
            "post": self.post,
            "timestamp": self.timestamp.strftime("%b %d %Y, %I:%M %p"),
            "total_likes": self.total_likes

        }

# This will keep Followers records
class Follow(models.Model):
    follower = models.CharField(max_length=30)
    following = models.CharField(max_length=30)
    status = models.BooleanField(default=False)

    class Meta:
        app_label = 'network'

    def __str__(self):
        return f" {self.id} Follower {self.follower} is following {self.following} = {self.status}"

    def serialize(self):
        return {
            "id": self.id,
            "follower": self.follower,
            "following": self.following,
            "status": self.status
        }

# This will keep the "likes" record
class Likes(models.Model):
    liker = models.CharField(max_length=30)
    post_id = models.IntegerField()
    status = models.BooleanField(default=False)

    class Meta:
        app_label = 'network'

    def __str__(self):
        return f"{self.id} {self.liker} {self.post_id} {self.status}"

    def serialize(self):
        return {
            "id": self.id,
            "liker": self.liker,
            "post_id": self.post_id,
            "status": self.status
        }









