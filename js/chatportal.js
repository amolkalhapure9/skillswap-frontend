let stompClient = null;

function loadPage(event){
    if(event)event.preventDefault();
    
    const params=new URLSearchParams(window.location.search);
    const userid=params.get("userid");
    
    fetch("http://localhost:8080/profile?userid="+userid,{
        method : "GET",
        headers : {
            "Authorization" : "Bearer "+localStorage.getItem("Token")
        }
    })
    .then(response=>response.json())
    .then(data=>{
        console.log(data);
         const chatusername=data.data.firstname+" "+data.data.lastname;
    console.log(chatusername);
    document.querySelector(".chatusername").innerHTML=chatusername;
    })
   

    fetch("http://localhost:8080/getMessage?userId="+userid,{
        method : "GET",
        headers : {
            "Authorization" : "Bearer "+localStorage.getItem("Token")
        }
    })
    .then(response=>response.json())
    .then(data=>{
        let msglist=data.data;

        msglist.forEach(list=>{
            console.log(list.content);
        })
        renderMessage(event, msglist);
    })

    

const socket =
    new WebSocket(
        "ws://localhost:8080/ws?token=" + localStorage.getItem("Token")
    );

    stompClient = Stomp.over(socket);
   

    stompClient.connect(
        {
             Authorization: "Bearer "+localStorage.getItem("Token")
        },
         function(frame) {
        console.log("Connected: " + frame);
         stompClient.subscribe(
                "/user/queue/messages",
                function(response) {
                     console.log("Executed");
                    const msg = JSON.parse(response.body);
                    console.log(msg);
                    console.log(msg.sendAt);
                    appendNewMessage(null, msg);
                }
            );
    });

}

function renderMessage(event, msglist){
    const container=document.querySelector(".MessageGallery");
    if(event){
        event.preventDefault();
    }

    msglist.forEach(msg=>{
        if(msg.senderId===localStorage.getItem(("USERID"))){
        let card=`
        <div class="mymsg">
                <div class="msginfo">
                    <h3 class="content">${msg.content}</h3>
                    <p class="date">${msg.sendAt}</p>
                </div>

                
            </div>
`;
container.innerHTML+=card;
        }
        else{
            let card=`
        <div class="usermsg">
                <div class="msginfo">
                    <h3 class="content">${msg.content}</h3>
                    <p class="date">${msg.sendAt}</p>
                </div>

                
            </div>
`;
container.innerHTML+=card;
        }
    })

}

function sendMessage(event) {
    if(event)event.preventDefault();

    const msg=document.getElementById("newmessage").value;
    const params=new URLSearchParams(window.location.search);
    const userid=params.get("userid");
    
    const message = {
        senderId: localStorage.getItem("USERID"),
        receiverId: userid,
        content: msg
    };
   

    stompClient.send(
        "/app/chat",
        {},
        JSON.stringify(message)
    );

    document.getElementById("newmessage").value="";
}

function appendNewMessage(event, msg){
      const container=document.querySelector(".MessageGallery");
    if(event){
        event.preventDefault();
    }

     if(msg.senderId===localStorage.getItem(("USERID"))){
        let card=`
        <div class="mymsg">
                <div class="msginfo">
                    <h3 class="content">${msg.content}</h3>
                    <p class="date">${msg.sendAt}</p>
                </div>

                
            </div>
`;
container.innerHTML+=card;
        }
        else{
            let card=`
        <div class="usermsg">
                <div class="msginfo">
                    <h3 class="content">${msg.content}</h3>
                    <p class="date">${msg.sendAt}</p>
                </div>

                
            </div>
`;
container.innerHTML+=card;
        }
}