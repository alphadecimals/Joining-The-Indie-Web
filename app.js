// getting ddocument object tusing the methd get element id and stores the return value as form.
const form = document.getElementById("guestbook-form");
const messageInput = document.getElementById("guest-message");
const nameImput = document.getElementById("guest-name");
const guestbookEntries = document.getElementById("guestbook-entries");
const characterCount = document.getElementById("character-count");
async function loadEntries() {
    try{
        guestbookEntries.textContent = "Loading guestbook entries... ♡";
        const response = await fetch("/api/entries");
        if (!response.ok) {
            throw new Error("Could not load guestbook entries.");
        }
        const entries = await response.json();
        guestbookEntries.innerHTML = "";
        if (entries.length === 0) {
            guestbookEntries.textContent = "No messages yet. Be the first to sign! ♡";
        } else {
            entries.forEach(displayEntry);
        }
    } catch (error) {
        console.error("Error loading guestbook entries:", error);
        guestbookEntries.textContent = "Oops! We couldn't load the guestbook. Please try again later. ♡";
    }
}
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

    const tokenInput = document.querySelector(
        '[name="cf-turnstile-response"]'
    );
    const token = tokenInput?.value;
    if (!token) {
        alert("Please complete the security verification! ♡");
        return;
    }

    const newEntry = {
        name: nameImput.value.trim(),
        message: messageInput.value.trim(),
        turnstileToken: token
    };

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try{
        const response = await fetch("/api/entries", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(newEntry)
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            turnstile.reset();
            alert(errorData.error || "Something went wrong. Please try again! ♡");
        return;
        }
        await loadEntries();
        form.reset();
        turnstile.reset();
        characterCount.textContent = "0 / 300 characters";
        } catch (error) {
            console.error("Error submitting guestbook entry:", error);
            turnstile.reset();
            alert("Couldn't submit your message. Please check your connection and try again! ♡");
        } finally {
            submitButton.disabled = false;
        }
    })

function displayEntry(entryData) {
    const entry = document.createElement("div");
    entry.classList.add("guestbook-entry");
    const name = document.createElement("h3");
    name.textContent = entryData.name;
    entry.appendChild(name);
    const date = document.createElement("time");
    date.dateTime = entryData.created_at.replace(" ", "T") + "Z";
    date.textContent = new Date(entryData.created_at + " UTC").toLocaleDateString("en-GB");
    entry.appendChild(date);
    const message = document.createElement("p");
    message.textContent = entryData.message;
    entry.appendChild(message);
    guestbookEntries.appendChild(entry);
}
