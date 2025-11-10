
document.addEventListener("DOMContentLoaded", function(){


    // Add event to Post Button to submit post
    document.querySelector(".postbutton").addEventListener("click", posting)

    // user is the current logged in User
    const user = document.querySelector(".user").innerHTML
    
    // if User is not authenticated (AnonymousUser), hide the post textbox
    if(user === "Guest"){
        document.querySelector(".posttextarea").style.display = "none"
    }
    else{
        document.querySelector(".posttextarea").style.display = "block"
    }
    
    
    // Add event to Follow/Unfollow button
    document.querySelector(".followbutton").addEventListener("click", function(event){
        follow_unfollow(event)
    })
    
    // Add event to the Following link in navbar
    document.querySelector(".following-link").addEventListener("click", function(){
        following_posts()
    })
    
    
    document.querySelector(".all-posts").addEventListener("click", function(){
        // user is the current logged in User
        const user = document.querySelector(".user").innerHTML
        main("posts_api", user, 0, 10)
    })

    // show all posts by default as the page loads 
    main("posts_api", user, 0, 10)
  
  
  // Add event to user
  document.querySelector(".user").addEventListener("click", function(){
      const user = event.target.innerHTML
      user_posts(user)
  })
  
  

})









function main(api, user, start, stop){

    // Each time the page refreshes, the old posts (duplicates) will be removed
    const cardHolder = document.querySelector("#card-holder")
    while(cardHolder.lastChild)
      {
        cardHolder.removeChild(cardHolder.lastChild);
      }
      
    
      const logged_inUser = document.querySelector(".user").innerHTML
      
// ********* PROFILE CARD *********************************************************************
            
            document.querySelector(".profileimage").src = "https://st.depositphotos.com/2101611/3925/v/600/depositphotos_39258143-stock-illustration-businessman-avatar-profile-picture.jpg"
            document.querySelector(".profile-title").innerHTML = user
            
            // fetch the following status for the user profile
            // and assign the text to the Follow - Unfollow button based on Following status
            fetch(`does_userFollow/${user}`)
            .then(response => response.json())
            .then(following_status => {
                if(following_status.status === true){
                document.querySelector(".followbutton").textContent = "Unfollow"
                }
                else if(following_status.status === false){
                    document.querySelector(".followbutton").textContent = "Follow"
                }
            })
            
            // if user is the current logged in User then hide the "Follow" button, otherwise show
            if(user === logged_inUser || logged_inUser === "Guest"){
               document.querySelector(".followbutton").style.display = "none" 
            }else{
                document.querySelector(".followbutton").style.display = "block"
            }
            
            
            fetch("/networkusers")
            .then(response => response.json())
            .then(following => {
                Object.keys(following).forEach(f => {
                    if (following[f].username === user){
                        document.querySelector(".profileimage").src = `${following[f].image}`
                        document.querySelector(".followers-counter").innerHTML = following[f].followers;
                        document.querySelector(".following-counter").innerHTML = following[f].following;
                        document.querySelector(".posts-counter").innerHTML = following[f].posts;
                    }
                })
            })
            


      
 //******** ALL POSTS *************************************************************************

     fetch(`/${api}`)
    .then(response => response.json())
    .then(data => {
        
        // get the length of all posts
        const posts_count = Object.keys(data).length;
        // call pagination function 
        make_pagination(api, user, posts_count)
        if(posts_count < 10){
            document.querySelector(".pagination-nav").style.display = "none"
        }
        else{
            document.querySelector(".pagination-nav").style.display = "block"
        }
       
      
        for (let key = start; key < stop; key++){

            const textarea = document.createElement("textarea")
            textarea.className = "textarea"
            const card = document.createElement("div")
            card.setAttribute("id", `card${key}`)
            card.className = "col border border-white shadow-lg p-3 mb-5 bg-white"
            const header = document.createElement("div")
            header.className = "header"
            const titleimage = document.createElement("img")
            titleimage.className = "titleimage rounded-circle"
            titleimage.src = `${data[key].image}`
            const title = document.createElement("p")
            title.setAttribute("id", `title${key}`)
            title.className = "title link link-primary"
            title.style.cursor = "pointer"
            
            // Add event to Title name of poster
            title.addEventListener("click", (event) => {
                const user = event.target.innerHTML
                user_posts(user)
                
            })
            
            const time = document.createElement("p")
            time.setAttribute("id", `time${key}`)
            time.className = "time"
            const body = document.createElement("p")
            body.setAttribute("id", `body${key}`)
            const likeCounter = document.createElement("p")
            likeCounter.innerHTML = data[key].total_likes
            likeCounter.className = "likecounter"
            const hr = document.createElement("hr")
            body.className = "body"
            const footer = document.createElement("div")
            footer.setAttribute("id", `footer${key}`)
            footer.className = "footer"

            const likeDiv = document.createElement("div")
            likeDiv.setAttribute("id", `like${key}`)
            likeDiv.className = "like"
            likeDiv.addEventListener("click",  (event) => {
                const logged_inUser = document.querySelector(".user").innerHTML
                if (event.target.innerHTML == "Like"){
                    event.target.innerHTML = "Unlike"
                    likeCounter.innerHTML = parseInt(likeCounter.innerHTML) + 1
                    // invoke the liking function 
                    liking_post(logged_inUser, data[key].id)
                }
                else if (event.target.innerHTML == "Unlike"){
                    event.target.innerHTML = "Like"
                    likeCounter.innerHTML = parseInt(likeCounter.innerHTML) - 1
                    // invoke the liking function 
                    liking_post(logged_inUser, data[key].id)
                }

            }) // end of event Listener on Like button
            
            const like = document.createElement("p")
            const logged_inUser = document.querySelector(".user").innerHTML
            like.innerHTML = "Like"
            // fetch the likings to see if the current user has liked the post
            fetch("/liking_post")
            .then(response => response.json())
            .then(likes => {
                // iterate over likes
                for(let i = 0; i < likes.length; i++){
                    // see if the current post id is in the likes and if the the liker is the current user
                    if(likes[i].liker === logged_inUser && likes[i].post_id === data[key].id){
                        like.innerHTML = "Unlike"
                    }
                }
            })
            
            const editDiv = document.createElement("div")
            editDiv.setAttribute("id", `edit${key}`)
            editDiv.className = "edit"
            const edit = document.createElement("p")
            edit.innerHTML = "Edit"
            
            editDiv.addEventListener("click", (event) => {
                if (event.target.innerHTML === "Edit"){
                body.style.display = "none"
                textarea.value = body.innerHTML
                card.appendChild(textarea)
                textarea.style.display = "block"
                event.target.innerHTML = "Save"
                }
                else if(event.target.innerHTML === "Save"){
                    let text = textarea.value;
                    body.innerHTML = text
                    textarea.value = ""
                    textarea.style.display = "none"
                    body.style.display = "block"
                    event.target.innerHTML = "Edit"
                    // this function will be invoked to send and update the post
                    commit_edit(data[key].id, text)

                }
            })// end of event Listener on Edit button


            title.innerHTML = data[key].poster
            time.innerHTML = data[key].timestamp
            body.innerHTML = data[key].post

            const cardHolder = document.querySelector("#card-holder")

            cardHolder.appendChild(card)
            card.appendChild(header)
            header.appendChild(titleimage)
            header.appendChild(title)
            card.appendChild(time)
            card.appendChild(body)
            card.appendChild(likeCounter)
            card.appendChild(hr)

            card.appendChild(footer)
            footer.appendChild(likeDiv)
            if(logged_inUser != "Guest"){
            likeDiv.appendChild(like)
            }
            if(data[key].poster === logged_inUser){
            footer.appendChild(editDiv)
            editDiv.appendChild(edit)
            }
            
        }// end of iterations over Posts
        
        // make the current page active in pagination
       document.querySelector(`.page${start}`).className = "page-item active"
       
    }) // end of Posts fetch request
    
}// end of main() function


// ********** FOLLOW and UNFOLLOW ************

function follow_unfollow(event){
    const user = document.querySelector(".user").innerHTML
    const following = document.querySelector(".profile-title").innerHTML
    const followers =   document.querySelector(".followers-counter")
    
    if(event.target.textContent === "Follow"){
        followers.innerHTML = parseInt(followers.innerHTML) + 1
        event.target.textContent = "Unfollow"
    }
    else if (event.target.textContent === "Unfollow"){
        followers.innerHTML = parseInt(followers.innerHTML) - 1
        event.target.textContent = "Follow"
    }
    
        
        function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            // Does this cookie string begin with the name we want?
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
const csrftoken = getCookie('csrftoken');
const request = new Request(
    `/users_followers`,
    {headers: {'X-CSRFToken': csrftoken}}
);

fetch(request, {
    method: 'POST',
    mode: 'same-origin',  
    body: JSON.stringify({
        follower: user,
        following: following
    })
}).then(function(response) {
    console.log(response)
});

    
}


// ******** POSTING FUNCTION ************

function posting(){
    
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            // Does this cookie string begin with the name we want?
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
const csrftoken = getCookie('csrftoken');
const post_content = document.querySelector(".textarea")
const request = new Request(
    "/posting_post",
    {headers: {'X-CSRFToken': csrftoken}}
);

fetch(request, {
    method: 'POST',
    mode: 'same-origin',  
    body: JSON.stringify({
        post: post_content.value
    })
}).then(function(response) {
    console.log(response)
});

// Clear the post text box
post_content.value = ""
// pass the current logged in user
const logged_inUser = document.querySelector(".user").innerHTML
// call the main function
main("posts_api", logged_inUser , 0, 10)

}

// ******** EDITING and UPDATE POST ************

function commit_edit(key, text){
    
    function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            // Does this cookie string begin with the name we want?
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
const csrftoken = getCookie('csrftoken');
const post_content = document.querySelector(".textarea")
const request = new Request(
    `/post_api_byid/${key}`,
    {headers: {'X-CSRFToken': csrftoken}}
);

fetch(request, {
    method: 'PUT',
    mode: 'same-origin',  
    body: JSON.stringify({
        post: text
    })
}).then(function(response) {
    console.log(response)
});

// call the main function
const logged_inUser = document.querySelector(".user").innerHTML
main(`posts_api`, logged_inUser, 0, 10)
    
    
}

// ******* LIKING POST ********

function liking_post(user, post_id){
    
    
        function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            // Does this cookie string begin with the name we want?
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
const csrftoken = getCookie('csrftoken');
const request = new Request(
    "/liking_post",
    {headers: {'X-CSRFToken': csrftoken}}
);

fetch(request, {
    method: 'POST',
    mode: 'same-origin',  
    body: JSON.stringify({
        user: user,
        post_id: post_id
    })
}).then(function(response) {
    console.log(response)
});
 
}

// ********** POSTS of PARTICULAR USER ********

function user_posts(user){
  
 // invoke the main function to print posts for a selected user   
main(`user_posts/${user}`, user, 0, 10)
}


// ********** FOLLOWING POSTS **************

function following_posts(){
    const logged_inUser = document.querySelector(".user").innerHTML
    
    // fetch the followers
    fetch("/following_users")
    .then(response => response.json())
    .then(users => {

        // loop over users
        for (let i = 0; i < Object.keys(users[0]).length; i++){
            main(`following_posts/${users[0][i]}`, logged_inUser, 0, 10)
        }
        
    })
    
}

//********* MAKE PAGINATION ***********

function make_pagination(api, user, posts_count){
    
    // alert(`Api: ${api}, User: ${user}. Posts Number: ${posts_count}`)

    
    // const pagination = document.querySelector(".pagination")
    const pagination_ul = document.querySelector(".pagination")
    // first clear all links to pagination (duplicates)
    while(pagination_ul.lastChild)
      {
        pagination_ul.removeChild(pagination_ul.lastChild);
      }
   
    
    // Add Previous link to pagination
    const previous = document.createElement("li")
    // Add event to Previous button for pagination
    previous.addEventListener("click", function(){
        // get the number of active page
        const active = parseInt(document.querySelector(".active").childNodes[0].innerHTML)
        // if active page is greater than 1, then calculate show the previous pair of posts
        if(active > 1){
        main(api, user, `${((active-1)*10)-10}`, `${(((active)*10)-10)}`)
        }
    })
    previous.className = "page-item"
    const previous_a = document.createElement("a")
    previous_a.className = "page-link"
    previous_a.innerHTML = "Previous"
    pagination_ul.appendChild(previous)
    previous.appendChild(previous_a)
    
    // make pages links for each pair of 10 posts
    for(let i = 0; i < posts_count-(i*10); i++){
    const page = document.createElement("li")
    page.className = `page-item page${i*10}`
    const page_a = document.createElement("a")
    page_a.className = "page-link"
    page_a.innerHTML = i+1
    // add event to each page link that will display the correspondent page
    page.addEventListener("click", function(){
        // for each 'start', see if smaller than the total posts
        if((i*10)+10 < posts_count){
        main(api, user, (i)*10, (i+1)*10)
        }
        else{
            main(api, user, i*10, (posts_count - (i * 10)+(i*10)))
        }
    })
    pagination_ul.appendChild(page)
    page.appendChild(page_a)
    }
    
    // Add Next link to pagination
    const next = document.createElement("li")
    // Add event to Next button
    next.addEventListener("click", function(){
        // get the number of active page
        const active = parseInt(document.querySelector(".active").childNodes[0].innerHTML)
        // if the total posts are less than the next pair of posts, return false to exit the function
        if (active*10 > posts_count){
            return false
        }
        // if the 'start' post number is less than the total posts
        if((active*10)+10 < posts_count){
            main(api, user, (active)*10, (active+1)*10)
        }
        // otherwise if the 'stop' posts are less than 10, calculate the remaining posts
        else{
            main(api, user, active*10, (active*10) + (posts_count - (active*10)))
        }
        
    })
    next.className = "page-item"
    const next_a = document.createElement("a")
    next_a.className = "page-link"
    next_a.innerHTML = "Next"
    pagination_ul.appendChild(next)
    next.appendChild(next_a)
    
    
}

