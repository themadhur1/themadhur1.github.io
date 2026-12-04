(function () {
  const cells = Array.from(document.querySelectorAll(".ttt-cell"));
  const tttStatus = document.getElementById("ttt-status");
  const tttReset = document.getElementById("ttt-reset");

  if (cells.length && tttStatus && tttReset) {
    const winningLines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    let board = Array(9).fill("");
    let player = "X";
    let finished = false;

    function resetTicTacToe() {
      board = Array(9).fill("");
      player = "X";
      finished = false;
      cells.forEach(function (cell, index) {
        cell.textContent = "";
        cell.disabled = false;
        cell.classList.remove("is-x", "is-o", "is-winner");
        cell.setAttribute("aria-label", "Cell " + (index + 1) + ", empty");
      });
      tttStatus.textContent = "X goes first.";
    }

    cells.forEach(function (cell, index) {
      cell.addEventListener("click", function () {
        if (finished || board[index]) return;
        board[index] = player;
        cell.textContent = player;
        cell.classList.add(player === "X" ? "is-x" : "is-o");
        cell.setAttribute("aria-label", "Cell " + (index + 1) + ", " + player);

        const winningLine = winningLines.find(function (line) {
          return line.every(function (position) { return board[position] === player; });
        });
        if (winningLine) {
          finished = true;
          winningLine.forEach(function (position) { cells[position].classList.add("is-winner"); });
          cells.forEach(function (item) { item.disabled = true; });
          tttStatus.textContent = player + " wins. Start a new round to play again.";
          return;
        }

        if (board.every(Boolean)) {
          finished = true;
          tttStatus.textContent = "It's a draw. Start a new round to play again.";
          return;
        }

        player = player === "X" ? "O" : "X";
        tttStatus.textContent = player + "'s turn.";
      });
    });

    tttReset.addEventListener("click", resetTicTacToe);
  }

  const memoryCards = Array.from(document.querySelectorAll(".memory-card"));
  const memoryStatus = document.getElementById("memory-status");
  const memoryReset = document.getElementById("memory-reset");

  if (memoryCards.length && memoryStatus && memoryReset) {
    const values = ["Java", "AEM", "API", "SQL", "Git", "Maven"];
    let firstCard = null;
    let matchedPairs = 0;
    let locked = false;
    let mismatchTimer = null;

    function shuffleCards() {
      const deck = values.concat(values);
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      return deck;
    }

    function resetMemory() {
      window.clearTimeout(mismatchTimer);
      mismatchTimer = null;
      firstCard = null;
      matchedPairs = 0;
      locked = false;
      const deck = shuffleCards();
      memoryCards.forEach(function (card, index) {
        card.dataset.value = deck[index];
        card.textContent = "?";
        card.disabled = false;
        card.classList.remove("is-open", "is-matched");
        card.setAttribute("aria-label", "Hidden card " + (index + 1));
      });
      memoryStatus.textContent = "Find all 6 pairs.";
    }

    memoryCards.forEach(function (card, index) {
      card.addEventListener("click", function () {
        if (locked || card.disabled || card === firstCard) return;
        card.textContent = card.dataset.value;
        card.classList.add("is-open");
        card.setAttribute("aria-label", "Card " + card.dataset.value);

        if (!firstCard) {
          firstCard = card;
          return;
        }

        const secondCard = card;
        locked = true;
        if (firstCard.dataset.value === secondCard.dataset.value) {
          firstCard.classList.add("is-matched");
          secondCard.classList.add("is-matched");
          firstCard.disabled = true;
          secondCard.disabled = true;
          firstCard.setAttribute("aria-label", "Matched pair " + firstCard.dataset.value);
          secondCard.setAttribute("aria-label", "Matched pair " + secondCard.dataset.value);
          matchedPairs++;
          firstCard = null;
          locked = false;
          memoryStatus.textContent = matchedPairs === values.length
            ? "All pairs found. Nice memory!"
            : matchedPairs + " of 6 pairs found.";
          return;
        }

        memoryStatus.textContent = "Not a match. Try another pair.";
        mismatchTimer = window.setTimeout(function () {
          [firstCard, secondCard].forEach(function (openCard) {
            openCard.textContent = "?";
            openCard.classList.remove("is-open");
            openCard.setAttribute("aria-label", "Hidden card " + (memoryCards.indexOf(openCard) + 1));
          });
          firstCard = null;
          mismatchTimer = null;
          locked = false;
          memoryStatus.textContent = matchedPairs + " of 6 pairs found.";
        }, 760);
      });
    });

    memoryReset.addEventListener("click", resetMemory);
    resetMemory();
  }

  const reactionTarget = document.getElementById("reaction-target");
  const reactionStart = document.getElementById("reaction-start");
  const reactionStatus = document.getElementById("reaction-status");

  if (reactionTarget && reactionStart && reactionStatus) {
    let reactionState = "idle";
    let reactionTimer = null;
    let signalTime = 0;

    function finishReaction(message, state) {
      window.clearTimeout(reactionTimer);
      reactionTimer = null;
      reactionState = "idle";
      reactionTarget.disabled = true;
      reactionTarget.classList.remove("is-waiting", "is-go");
      if (state) reactionTarget.classList.add(state);
      reactionTarget.textContent = message;
      reactionStart.disabled = false;
      reactionStart.textContent = "Try again";
    }

    reactionStart.addEventListener("click", function () {
      window.clearTimeout(reactionTimer);
      reactionState = "waiting";
      reactionTarget.disabled = false;
      reactionTarget.classList.remove("is-go", "is-early");
      reactionTarget.classList.add("is-waiting");
      reactionTarget.textContent = "Wait for it...";
      reactionStart.disabled = true;
      reactionStart.textContent = "Wait...";
      reactionStatus.textContent = "Tap the target only when it changes color.";

      const delay = 1300 + Math.random() * 2600;
      reactionTimer = window.setTimeout(function () {
        reactionState = "go";
        signalTime = performance.now();
        reactionTarget.classList.remove("is-waiting");
        reactionTarget.classList.add("is-go");
        reactionTarget.textContent = "Tap now!";
        reactionStatus.textContent = "Go!";
      }, delay);
    });

    reactionTarget.addEventListener("click", function () {
      if (reactionState === "waiting") {
        finishReaction("Too soon", "is-early");
        reactionStatus.textContent = "You jumped the signal. Try again.";
      } else if (reactionState === "go") {
        const reactionTime = Math.round(performance.now() - signalTime);
        finishReaction(reactionTime + " ms", "");
        reactionStatus.textContent = "Your reaction time was " + reactionTime + " milliseconds.";
      }
    });
  }
})();
