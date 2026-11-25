const topics = [
  "You as the alphabet: Write something related to you for each letter of the alphabet.",
  "Your favorite smells",
  "Create a specific playlist for a special event (a date, your wedding, a late-night drive) and write your thoughts on the songs.",
  "Your favorite music artists and why you appreciate them.",
  "If everything were possible: What would you want to change about yourself?",
  "Video essays: Your own essay on a niche interest, pop culture theory, or everyday observation that you could talk about for hours without getting bored and love sharing with friends.",
  "List some random things that carry personal meaning or significance to you.",
  "What does home feel like to you?",
  "If today had a color palette, what colors would it hold?",
  "Everyday sounds that instantly make you feel peaceful, energized, or nostalgic just by hearing them (for example, a distant train passing at midnight, the bubbling of a coffee maker, or the rustle of an old book's pages) and the memories they evoke.",
  "You as a Time of Day: Compare your personality to a specific moment of the day or a type of weather (such as \"9:30 AM on a late October Sunday\" or \"the coolness right after a summer rain\") and describe the details of that atmosphere.",
  "Objects you get a strange satisfaction from touching (freshly washed linen sheets, a cold ceramic mug, worn paper edges) and what they mean to you.",
  "Script for a Perfect Day: An hour-by-hour flow of an ideal day from waking up in the morning to going to sleep at night, with zero responsibilities, budget limits, or rush, including every detail from what you would wear to what you would eat.",
  "Analyze the items currently in your bag, wallet, or on your desk as if they were historical artifacts discovered 500 years from now; what do these objects say about you?",
  "Habits unique to you, the order in which you eat a certain meal, small things you do while walking, or strange personal rules nobody else knows about.",
  "Strangers you only saw once in your life yet somehow never forgot (an elderly woman sitting across from you on the subway, a bookseller you chatted with briefly) and the stories you imagine about them.",
  "An analysis of characters from books, movies, or shows in whom you found a piece of yourself, or those you wish were your friends in real life.",
  "If you opened your dream café, bookstore, or stationery shop, what would its name be, what music would play inside, what would the decor look like, and who would the regulars be?",
  "A list of small, accessible things that instantly cheer you up when you are feeling down and do not depend on anyone else."
];

const topicList = document.querySelector("#topic-list");
const selection = document.querySelector("#selected-topic");
const shuffleButton = document.querySelector("#shuffle-topics");
let selectedIndex = -1;
let isShuffling = false;

function getTopicParts(topic) {
  const colonIndex = topic.indexOf(":");
  if (colonIndex === -1) {
    return null;
  }

  return {
    label: topic.slice(0, colonIndex + 1),
    remainder: topic.slice(colonIndex + 1)
  };
}

function renderTopic(index, isSelected = false) {
  const topic = topics[index];
  const parts = getTopicParts(topic);
  selection.replaceChildren();

  if (parts) {
    const label = document.createElement("strong");
    label.textContent = parts.label;
    selection.append(label, document.createTextNode(parts.remainder));
  } else {
    selection.textContent = topic;
  }

  if (isSelected) {
    selectedIndex = index;
    updateSelectedOption();
  }
}

function updateSelectedOption() {
  topicList.querySelectorAll(".topic-picker__option").forEach((option, index) => {
    option.setAttribute("aria-pressed", String(index === selectedIndex));
  });
}

function selectTopic(index) {
  if (isShuffling) {
    return;
  }

  renderTopic(index, true);
}

function getRandomTopicIndex(excludeIndex = -1) {
  const availableIndexes = topics
    .map((_, index) => index)
    .filter((index) => index !== excludeIndex);
  return availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
}

function finishShuffle(index) {
  renderTopic(index, true);
  topicList.children[index].querySelector("button").scrollIntoView({
    block: "nearest",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  });
  isShuffling = false;
  shuffleButton.disabled = false;
  topicList.querySelectorAll("button").forEach((button) => {
    button.disabled = false;
  });
}

function shuffleTopics() {
  if (isShuffling) {
    return;
  }

  const previousIndex = selectedIndex;
  const finalIndex = getRandomTopicIndex(previousIndex);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishShuffle(finalIndex);
    return;
  }

  isShuffling = true;
  shuffleButton.disabled = true;
  topicList.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
  selectedIndex = -1;
  updateSelectedOption();

  const delays = [55, 70, 85, 105, 130, 155, 190, 230];
  let step = 0;

  function showNextTopic() {
    if (step === delays.length) {
      finishShuffle(finalIndex);
      return;
    }

    renderTopic(getRandomTopicIndex());
    window.setTimeout(showNextTopic, delays[step]);
    step += 1;
  }

  renderTopic(getRandomTopicIndex());
  window.setTimeout(showNextTopic, delays[step]);
  step += 1;
}

topics.forEach((topic, index) => {
  const item = document.createElement("li");
  const button = document.createElement("button");
  const parts = getTopicParts(topic);

  button.className = "topic-picker__option";
  button.type = "button";
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => selectTopic(index));

  if (parts) {
    const label = document.createElement("strong");
    label.textContent = parts.label;
    button.append(label, document.createTextNode(parts.remainder));
  } else {
    button.textContent = topic;
  }

  item.append(button);
  topicList.append(item);
});

shuffleButton.addEventListener("click", shuffleTopics);
