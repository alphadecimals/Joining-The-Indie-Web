// getting ddocument object tusing the methd get element id and stores the return value as form.
const form = document.getElementById("guestbook-form");
const messageInput = document.getElementById("guest-message");
const nameImput = document.getElementById("guest-name");
const guestbookEntries = document.getElementById("guestbook-entries");
const characterCount = document.getElementById("character-count");
async function loadEntries() {
    const response = await fetch("/api/entries");
    const entries = await response.json();

    entries.forEach(displayEntry);}
loadEntries();
console.log(form);

form.addEventListener("input",function(){
    characterCount.textContent = messageInput.value.length + " / 300 characters";
    if (messageInput.value.length >= 250) {
        characterCount.style.color = "red";
    } else {
        characterCount.style.color = "";
    }

})

form.addEventListener("submit",async function(event){
    event.preventDefault();
    if (nameImput.value.trim() === "" || messageInput.value.trim() === "") {
        alert("Please enter your name and a message! ♡");
        return;
    }

    console.log("Guestbook submitted!")
    console.log(nameImput.value);
    console.log(messageInput.value);

    const newEntry = {
        name: nameImput.value,
        message: messageInput.value
    };
    const response = await fetch("/api/entries", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(newEntry)
    });
    if (!response.ok) {
        alert("Something went wrong. Please try again! ♡");
    return;
}
    guestbookEntries.innerHTML = "";
    await loadEntries();
    form.reset();
    characterCount.textContent = "0 / 300 characters";
})

function displayEntry(entryData) {
    const entry = document.createElement("div");
    entry.classList.add("guestbook-entry");
    const name = document.createElement("h3");
    name.textContent = entryData.name;
    entry.appendChild(name);
    const date = document.createElement("small");
    date.textContent = entryData.created_at;
    entry.appendChild(date);
    const message = document.createElement("p");
    message.textContent = entryData.message;
    entry.appendChild(message);
    guestbookEntries.appendChild(entry);
}
