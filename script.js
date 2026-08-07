const bouquetWords = [
  'Love', 'Grace', 'Joy', 'Warmth', 'Sparkle', 'Kindness', 'Hope',
  'Beauty', 'Radiance', 'Cheer', 'Courage', 'Gentleness', 'Peace', 'Smiles',
  'Laughter', 'Strength', 'Wonder', 'Magic', 'Comfort', 'Bloom', 'Dreams',
  'Sunshine', 'Delight', 'Sweetness', 'Harmony', 'Glory', 'Treasure', 'Nurture',
  'Lucky', 'Cherished', 'Bliss', 'Inspiration', 'Brilliance', 'Dazzle', 'Euphoria',
  'Tenderness', 'Glamour', 'Celebrate', 'Forever', 'Happiness', 'Thankful', 'Lovely'
];

const bouquetContainer = document.getElementById('bouquet-words');
if (bouquetContainer) {
  bouquetWords.forEach((word) => {
    const chip = document.createElement('span');
    chip.textContent = word;
    bouquetContainer.appendChild(chip);
  });
}


const surpriseCards = document.querySelectorAll('.surprise-card');
const letterCards = document.querySelectorAll('.surprise-letter');
const quizQuestions = document.querySelectorAll('.quiz-question');
const quizResult = document.getElementById('quiz-result');
const checkButton = document.getElementById('check-quiz');
const copyLinkButton = document.getElementById('copy-share-link');
const shareLinkStatus = document.getElementById('share-link-status');
const letterStoragePrefix = 'birthday-letter-';

function getStoredLetterValue(letterName) {
  try {
    return localStorage.getItem(`${letterStoragePrefix}${letterName}`);
  } catch (error) {
    console.warn('Could not read saved letter text.', error);
    return null;
  }
}

function saveLetterValue(letterName, value) {
  try {
    localStorage.setItem(`${letterStoragePrefix}${letterName}`, value);
  } catch (error) {
    console.warn('Could not save letter text.', error);
  }
}

function getSharedLetterData() {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const encodedValue = searchParams.get('notes') || searchParams.get('letters');
    if (!encodedValue) return null;

    if (typeof LZString !== 'undefined') {
      try {
        return JSON.parse(LZString.decompressFromEncodedURIComponent(encodedValue));
      } catch (error) {
        // fall back to the older plain JSON format
      }
    }

    try {
      return JSON.parse(encodedValue);
    } catch (error) {
      return JSON.parse(decodeURIComponent(encodedValue));
    }
  } catch (error) {
    console.warn('Could not read shared letter text.', error);
    return null;
  }
}

function buildShareUrl() {
  const lettersToShare = {};
  let hasContent = false;

  letterCards.forEach((card) => {
    const textarea = card.querySelector('textarea');
    const letterName = card.dataset.letter || 'letter';

    if (textarea) {
      lettersToShare[letterName] = textarea.value;
      if (textarea.value.trim()) {
        hasContent = true;
      }
    }
  });

  const url = new URL(window.location.href);
  if (hasContent) {
    const encoded = typeof LZString !== 'undefined'
      ? LZString.compressToEncodedURIComponent(JSON.stringify(lettersToShare))
      : JSON.stringify(lettersToShare);
    url.searchParams.set('notes', encoded);
    url.searchParams.delete('letters');
  } else {
    url.searchParams.delete('notes');
    url.searchParams.delete('letters');
  }

  return url.toString();
}

function persistLetterData() {
  const updatedUrl = buildShareUrl();
  window.history.replaceState({}, '', updatedUrl);
  return updatedUrl;
}

async function copyShareLink() {
  const url = persistLetterData();
  try {
    await navigator.clipboard.writeText(url);
    if (shareLinkStatus) {
      shareLinkStatus.textContent = 'Link copied! Your mom will see the notes.';
    }
  } catch (error) {
    if (shareLinkStatus) {
      shareLinkStatus.textContent = 'Copy failed. Please copy the address from the browser bar.';
    }
  }
}

surpriseCards.forEach((card) => {
  const toggle = card.querySelector('.card-toggle');
  if (!toggle) return;

  toggle.addEventListener('click', () => {
    const isOpen = card.classList.contains('open');

    surpriseCards.forEach((item) => {
      item.classList.remove('open');
      const itemToggle = item.querySelector('.card-toggle');
      if (itemToggle) {
        itemToggle.setAttribute('aria-expanded', 'false');
      }
    });

    if (!isOpen) {
      card.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
    }

  });
});


letterCards.forEach((card) => {
  const toggle = card.querySelector('.letter-toggle');
  const textarea = card.querySelector('textarea');
  if (!toggle) return;

  if (textarea) {
    const sharedLetters = getSharedLetterData();
    const letterName = card.dataset.letter || 'letter';
    const sharedValue = sharedLetters?.[letterName];
    const savedValue = sharedValue !== undefined ? sharedValue : getStoredLetterValue(letterName);

    if (savedValue !== null) {
      textarea.value = savedValue;
    }

    if (textarea.value.trim()) {
      card.classList.add('open');
      const letterToggle = card.querySelector('.letter-toggle');
      if (letterToggle) {
        letterToggle.setAttribute('aria-expanded', 'true');
      }
    }

    textarea.addEventListener('input', () => {
      saveLetterValue(letterName, textarea.value);
      persistLetterData();
    });
  }

  toggle.addEventListener('click', () => {
    const isOpen = card.classList.contains('open');

    letterCards.forEach((item) => {
      item.classList.remove('open');
      const itemToggle = item.querySelector('.letter-toggle');
      if (itemToggle) {
        itemToggle.setAttribute('aria-expanded', 'false');
      }
    });

    if (!isOpen) {
      card.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
    }
  });
});

if (copyLinkButton) {
  copyLinkButton.addEventListener('click', copyShareLink);
}

persistLetterData();

quizQuestions.forEach((question) => {
  question.querySelectorAll('.option').forEach((button) => {
    button.addEventListener('click', () => {
      question.querySelectorAll('.option').forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
    });
  });
});

if (checkButton) {
  checkButton.addEventListener('click', () => {
    let score = 0;
    quizQuestions.forEach((question) => {
      const selected = question.querySelector('.option.active');
      const correctIndex = Number(question.dataset.correct);
      if (selected) {
        const selectedIndex = Array.from(question.querySelectorAll('.option')).indexOf(selected);
        if (selectedIndex === correctIndex) {
          score += 1;
        }
      }
    });

    if (score === quizQuestions.length) {
      quizResult.textContent = 'Perfect! You know Mom best — and she is absolutely wonderful.';
    } else if (score >= 1) {
      quizResult.textContent = `You got ${score} out of ${quizQuestions.length} right. That is a lovely start!`;
    } else {
      quizResult.textContent = 'Pick a few answers and try again — the love is still there.';
    }
  });
}
