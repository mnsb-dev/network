from django.urls import path
from . import views

urlpatterns = [
        path("", views.index, name="index"),
        path("register_user", views.register_user, name="register_user"),
        path("login_user", views.login_user, name="login_user"),
        path("logout_user", views.logout_user, name="logout_user"),
        path("posting_post", views.posting_post, name="posting_post"),
        path("posts_api", views.posts_api, name="posts_api"),
        path("post_api_byid/<int:post_id>", views.post_api_byid, name="post_api_byid"),
        path("user_posts/<str:user>", views.user_posts, name="user_posts"),
        path("liking_post", views.liking_post, name="liking_post"),
        path("users_followers", views.users_followers, name="users_followers"),
        path("networkusers", views.networkusers, name="networkusers"),
        path("following_users", views.following_users, name="following_users"),
        path("does_userFollow/<str:user>", views.does_userFollow, name="does_userFollow"),
        path("following_posts/<str:following>", views.following_posts, name="following_posts")
    ]