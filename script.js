
        //magumba school portal

        // 1. mobile navigation

        const menuBtn = document.getElementById("menuBtn");
        const navigation = document.getElementById("navigation");
        menuBtn.addEventListener("click",function(){
            navigation.classList.toggle("show");
        });
        //close navigation after

        const navLinks = document.querySelectorAll(".navigation a");
        navLinks.forEach(function(link){
            link.addEventListener("click", function(){
                navigation.classList.remove("show");

            });
        });

        // 2. class selection

        const classButtons = document.querySelectorAll(".class-card");
        let selectedClass = "All";

        classButtons.forEach(function(button) {
            button.addEventListener("click" , function(){
                classButtons.forEach(function(item){
                   item.classList.remove("selected");

                });
                button.classList.add("selected");
                selectedClass = button.dataset.class;
                displayResources();
            });
            
        });

        //3. learning resources
       
        //this array will later be replaced by document retrived from firebase.

        const resources = [];


        //4.display resources

        const resourceList = document.getElementById("resourceList");
        const emptyMessage = document.getElementById("emptyMessage");
        function displayResources(){
            const searchText = document.getElementById("searchInput")
            .value
            .toLowerCase();
            resourceList.innerHTML="";
            const filteredResources = resources.filter(function(item){
                const matchesSearch = 
                item.title.toLowerCase().includes(searchText) ||
                item.subject.toLowerCase().includes(searchText);
                
             const matchesClass = 
             selectedClass === "All"||
             item.class === selectedClass;
             return matchesSearch && matchesClass;

            });

            //displaying matching resources

            filteredResources.forEach(function(item){

                const card = document.createElement("div");
                card.className= "resource-card";
               
                card.innerHTML = `
                <span class="resource-type">
                    ${item.type}
                </span>
                    <h3>${item.tittle}</h3>
                    <p>Subject: ${item.subject}</p>
                    <p> Class: ${item.class}</p>
                    <a href="${item.url}" target="_blank" rel="noopener noreferrer"> open document </a>
                `;
                resourceList.appendChild(card);
                

                
            });   
            
            
            //display message when no resources exsist

            if(filteredResources.length === 0){
                emptyMessage.style.display = "block";
                emptyMessage.textContent = "No matching learning materials found.";
            } else {
                emptyMessage.style.display = "none";

            }
        }

        //5. search button

        const searchBtn = document.getElementById("searchBtn");
        searchBtn.addEventListener("click" , function(){
            displayResources();

        });

        //seach automatically while typing

        document.getElementById("searchInput")
        .addEventListener("input", displayResources);


        
// Student login and registration
const loginButton = document.getElementById("resultLogin");

if (loginButton) {
    loginButton.addEventListener("click", async function() {

        const email = prompt("Enter your student email:");
        if (!email) return;

        const password = prompt("Enter your password:");
        if (!password) return;

        const createAccount = confirm(
            "Are you a new student? Press OK to register. Press Cancel to login."
        );

        try {
            let result;

            if (createAccount) {
                result = await firebase.auth()
                    .createUserWithEmailAndPassword(email.trim(), password);
            } else {
                result = await firebase.auth()
                    .signInWithEmailAndPassword(email.trim(), password);
            }

            alert("Welcome to Magumba School Portal!");

        } catch (error) {
            alert("Login error: " + error.message);
        }
    });
}


        //7.initialize website

        displayResources();
        console.log("Magumba school portal is running!");
    
