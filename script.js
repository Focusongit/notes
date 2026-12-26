const STORAGE_KEY = "notes-app.notes";

const form = document.querySelector("#note-form");
const textBox = document.querySelector("#note-text");
const list = document.querySelector("#note-list");
const emptyMessage = document.querySelector("#empty-message");
const errorMessage = document.querySelector("#error-message");
const offlineMessage = document.querySelector("#offline-message");

// Notes are stored newest first, as { text, createdAt }.
function loadNotes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = message === "";
}

function showNotes() {
  let notes;
  try {
    notes = loadNotes();
  } catch {
    showError("Your saved notes could not be read.");
    return;
  }

  emptyMessage.hidden = notes.length > 0;
  list.replaceChildren(...notes.map((note) => {
    const item = document.createElement("li");

    // textContent shows typed HTML as plain text, so it cannot run.
    const text = document.createElement("p");
    text.className = "note-text";
    text.textContent = note.text;

    const time = document.createElement("time");
    time.dateTime = note.createdAt;
    time.textContent = new Date(note.createdAt).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });

    item.append(text, time);
    return item;
  }));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = textBox.value.trim();

  if (text !== "") {
    try {
      const note = { text, createdAt: new Date().toISOString() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify([note, ...loadNotes()]));
    } catch {
      showError("This note could not be saved. Your text is still in the box.");
      return;
    }
    textBox.value = "";
    showError("");
    showNotes();
  }

  textBox.focus();
});

// Keep the list current when notes are added in another tab.
window.addEventListener("storage", showNotes);

function showConnection() {
  offlineMessage.hidden = navigator.onLine;
}

window.addEventListener("online", showConnection);
window.addEventListener("offline", showConnection);

showNotes();
showConnection();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.error("Offline support could not start:", error);
  });
}
