import json
from django.http import JsonResponse
from django.utils import timezone
from django.shortcuts import render, HttpResponse, HttpResponseRedirect
from django.urls import reverse
from .models import Posts, Follow, NetworkUser, Likes
from .forms import Register
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import csrf_protect, csrf_exempt


# Create your views here.

# alpha = User.objects.create_user("Alpha", "alpha@mail.com", password="pass")
# alpha.save()
# bravo = User.objects.create_user("Bravo", "bravo@mail.com", password="pass")
# bravo.save()
# charlie = User.objects.create_user("Charlie", "alpha@mail.com", password="pass")
# charlie.save()

# alpha = NetworkUser(username="Alpha")
# alpha.save()
# bravo = NetworkUser(username="Bravo")
# bravo.save()
# charlie = NetworkUser(username="Charlie")
# charlie.save()

# post1 = Posts(poster="Alpha", post="My name is Alpha")
# post1.save()
# post2 = Posts(poster="Bravo", post="My name is Bravo")
# post2.save()
# post3 = Posts(poster="Charlie", post="My name is Charlie")
# post3.save()





# follower = User.objects.get(username="Charlie")
# following = User.objects.get(username="Alpha")
# if Follow.objects.filter(follower=follower, following=following, status=True):
#     print(f"{follower} already follows {following}")
# else:
#     following = Follow(follower=follower, following=following, status=True)
#     following.save()


# networkuser = NetworkUser(username=username)
# networkuser.save()



def index(request):
    if str(request.user) == "AnonymousUser":
        user = "Guest"
    else:
        user = str(request.user)
    return render(request, "network/posts.html", {
        "user": user
    })

# register
def register_user(request):
    if request.method == "POST":
        form = Register(request.POST)
        if form.is_valid():
            username = form.cleaned_data["username"]
            email = form.cleaned_data["email"]
            password = form.cleaned_data["password"]
            profile = form.cleaned_data["profile"]
            image = form.cleaned_data["image"]
            if User.objects.filter(username=username):
                return render(request, "network/register.html", {
                    "registerform": Register(),
                    "user": "Guest",
                    "message": f"username {username} already exists!"
                })
            else:
                user = User.objects.create_user(username, email, password)
                user.save()
                networkuser = NetworkUser(username=username, profile=profile, image=image)
                networkuser.save()
                return HttpResponseRedirect(reverse("login_user"))
    return render(request, "network/register.html",{
        "registerform": Register(),
        "user": "Guest",
        "message": "REGISTER"
    })
    
# login user  
@csrf_protect
def login_user(request):
    if request.method == "POST":
        username = request.POST["username"]
        password = request.POST["password"]
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return HttpResponseRedirect(reverse("index"))
        else:
            return render(request, "network/login.html", {
                "message": "Wrong Credentials",
                "user": "Guest"
            })
    
    return render(request, 'network/login.html',{
        "user": "Guest"
    })
   

def logout_user(request):
    logout(request)
    return HttpResponseRedirect(reverse("index"))
            
    
    
# getting all posts    
def posts_api(request):
    # get all recrods in posts and likes
    posts_id = Posts.objects.all()
    likes = Likes.objects.all()
    # iterate on posts id and posts id's in likes
    for post in posts_id:
        for like in likes:
            # if post id is in likes 
            if post.id == like.post_id:
                # see wheter the like status is true
                total_likes = Likes.objects.filter(post_id=post.id, status=True)
                # get the length of total querries that have True status of likes and assign to post total likes
                post.total_likes = len(total_likes)
                post.save()
    # get all users
    users = NetworkUser.objects.all()
    # iterate over users
    for user in users:
        # get posts for user
        if Posts.objects.filter(poster=user.username):
            user_posts = Posts.objects.filter(poster=user.username)
            NetworkUser.objects.filter(username=user.username).update(posts=len(user_posts))

    # get all posts with order by timestamp convert to Json          
    posts = Posts.objects.all()
    posts = posts.order_by("-timestamp").all()
    return JsonResponse([post.serialize() for post in posts], safe=False)

# Editing and updating a post
@csrf_protect
def post_api_byid(request, post_id):
    if request.method == "PUT":
        # get data from the fetch request
        data = json.loads(request.body)
        # search the post by its id
        post = Posts.objects.get(pk=post_id)
        # update the post with the new post
        post.post = data["post"]
        # update the timestamp with the current time and date 
        post.timestamp = timezone.now()
        post.save()
    # return the post as JSON entry if the request is not PUT
    if Posts.objects.filter(pk=post_id):
        posts = Posts.objects.filter(pk=post_id)
        return JsonResponse([post.serialize() for post in posts], safe=False)    
    else:
        return JsonResponse({"message": f"Post with  id {post_id} does not exist!"})
        
# Posting a post
@csrf_protect
def posting_post(request):
    if request.method == "POST":
        # get data from fetch POST
        data = json.loads(request.body)
        # get post_content from fetch post
        post = data["post"]
        # get poster from the signed in user
        poster = request.user
        # get user image 
        user = NetworkUser.objects.get(username=poster)
        # submitting post
        submit_post = Posts(poster=poster, post=post, image=user.image)
        submit_post.save()
        return render(request, "network/posts.html")
    return JsonResponse({"message": "There is a problem in posting the post"})
    
# Liking posts
@csrf_protect
def liking_post(request):
    if request.method == "POST":
        # get user and post id from fetch request
        data = json.loads(request.body)
        user = data["user"]
        post_id = data["post_id"]
        # Look if the user has already unliked a post
        if Likes.objects.filter(liker=user, post_id=post_id, status=False):
            # like the post
            Likes.objects.filter(liker=user, post_id=post_id, status=False).update(status=True)
            # Look if a user has already liked a post
        elif Likes.objects.filter(liker=user, post_id=post_id, status=True):
            # Unlike the post
            Likes.objects.filter(liker=user, post_id=post_id, status=True).update(status=False)
    #   otherwise like the post
        else:
            like_post = Likes(liker=user, post_id=post_id, status=True)
            like_post.save()
            return render(request, "network/posts.html", {
                "user": str(request.user)
            })
    likes = Likes.objects.filter(status=True)
    return JsonResponse([like.serialize() for like in likes], safe=False)
    
# follow & unfollow
@csrf_protect
def users_followers(request):
    if request.method == "POST":
        data = json.loads(request.body)
        follower = data["follower"]
        following = data["following"]
        if Follow.objects.filter(follower=follower, following=following, status=False):
            Follow.objects.filter(follower=follower, following=following, status=False).update(status=True)
        elif Follow.objects.filter(follower=follower, following=following, status=True):
            Follow.objects.filter(follower=follower, following=following, status=True).update(status=False)
        else:
            follow = Follow(follower=follower, following=following, status=True)
            follow.save()
    followers = Follow.objects.all()
    return JsonResponse([follower.serialize() for follower in followers], safe=False)
    
# network users followers and following
def networkusers(request):
    users = NetworkUser.objects.all()
    for user in users:
        # get  followers for the user with status True
        follower = Follow.objects.filter(follower=user.username, status=True)
        # get the user record from NetWork User
        network_user_follower = NetworkUser.objects.get(username=user.username)
        # assign the number of followers
        network_user_follower.followings = len(follower)
        # save the record
        network_user_follower.save()
        # get followings of the user with status True
        following = Follow.objects.filter(following=user.username, status=True)
        # get the user record from NetWork User
        network_user_following = NetworkUser.objects.get(username=user.username)
        # assign the followings to user
        network_user_following.followers = len(following)
        # save the record
        network_user_following.save()
    networkusers = NetworkUser.objects.all()
    return JsonResponse([networkuser.serialize() for networkuser in networkusers], safe=False)

# get the posts for a selected user
def user_posts(request, user):
        posts = Posts.objects.filter(poster=user)
        posts = posts.order_by("-timestamp").all()
        return JsonResponse([post.serialize() for post in posts], safe=False)

# get the Following status for a user (profile), if the logged in User follows or not the user     
def does_userFollow(request, user):
    # get the logged in user
    logged_inUser = str(request.user)
    # look for the true status of the user if followed or not by the current logged in User
    if Follow.objects.filter(follower=logged_inUser, following=user, status=True):
        # return true if true
        return JsonResponse({"status": True})
    else:
        # return false if false
        return JsonResponse({"status": False})
        
        
# get the posts of users who are being followed
def following_posts(request, following):
    # get the posts for the (following) user
    posts = Posts.objects.filter(poster=following)
    # order by timestamp
    posts = posts.order_by("-timestamp").all()
    # return the posts as JSON
    return JsonResponse([post.serialize() for post in posts], safe=False)
    
  
def following_users(request):
    # the follower is the current logged in user
    follower = str(request.user)
    # create list for all user that are followed
    user_s = []
    # find all users that the current user (follower) is following
    users = Follow.objects.filter(follower=follower, status=True) 
    # loop over the querry and add the user that is followed in the users list
    for user in users:
        user_s.append(user.following)
    # if there is no user, add empty string to the list so that the list does not remain empty
    if(len(user_s)) < 1:
        user_s.append("")
        # return the users as JSON
    return JsonResponse([user_s], safe=False)
    
        
    
        