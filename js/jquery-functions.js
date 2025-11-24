$("document").ready(function () {
    sessionStorage.clear();

    var generatedData = null;
    var faqData = null;
    var currentQuestionId = "q1";
    var historyStack = [];

    function hideFormBtns() {
        $("#nextQuestion").hide();
        $("#backButton").hide();
    }

    function getGeneratedQuestions() {
        return fetch("question-utils/questions-gen.json")
            .then((response) => response.json())
            .then((data) => {
                generatedData = data;
                loadQuestion(currentQuestionId);
            })
            .catch((error) => {
                console.error("Error loading generated questions:", error);
                $(".question-container").html("<div>Error loading questions.</div>");
            });
    }

    function getFaq() {
        return fetch("question-utils/faq.json")
            .then((response) => response.json())
            .then((data) => {
                faqData = data;
                loadFaqs();
            })
            .catch((error) => {
                console.error("Failed to fetch faq.json:", error);
            });
    }

    function findQuestionById(id) {
        if (!generatedData) return null;
        return generatedData.questions.find(q => q.id === id);
    }

    function findKnockoutById(id) {
        if (!generatedData) return null;
        return generatedData.knockouts.find(k => k.id === id);
    }

    function loadFaqs() {
        if (!faqData) return;

        var faqTitle = "Συχνές Ερωτήσεις";
        var faqElement = document.createElement("div");

        faqElement.innerHTML = `
        <div class="govgr-heading-m" tabIndex="15">
          ${faqTitle}
        </div>
    `;

        var ft = 16;
        faqData.forEach((faqItem) => {
            var faqSection = document.createElement("details");
            faqSection.className = "govgr-accordion__section";
            faqSection.tabIndex = ft;

            faqSection.innerHTML = `
        <summary class="govgr-accordion__section-summary">
          <h2 class="govgr-accordion__section-heading">
            <span class="govgr-accordion__section-button">
              ${faqItem.question}
            </span>
          </h2>
        </summary>
        <div class="govgr-accordion__section-content">
          <p class="govgr-body">
            ${faqItem.answer} 
          </p>
        </div>
      `;

            faqElement.appendChild(faqSection);
            ft++;
        });

        $(".faqContainer").html(faqElement);
        $(".faqContainer").show();
    }

    function loadQuestion(qId) {
        $("#nextQuestion").show();

        if (historyStack.length > 0) {
            $("#backButton").show();
        } else {
            $("#backButton").hide();
        }

        var questionObj = findQuestionById(qId);

        if (!questionObj) {
            console.error("Question not found:", qId);
            return;
        }

        var questionElement = document.createElement("div");

        questionElement.innerHTML = `
        <div class='govgr-field'>
            <fieldset class='govgr-fieldset'>
                <legend role='heading' aria-level='1' class='govgr-fieldset__legend govgr-heading-l'>
                    ${questionObj.text}
                </legend>
                <div class='govgr-radios'>
                    <ul>
                        ${questionObj.options
                .map(
                    (option) => `
                            <div class='govgr-radios__item'>
                                <label class='govgr-label govgr-radios__label'>
                                    ${option.label}
                                    <input class='govgr-radios__input' type='radio' name='question-option' value='${option.value}' />
                                </label>
                            </div>
                        `
                )
                .join("")}
                    </ul>
                </div>
            </fieldset>
        </div>
    `;

        $(".question-container").html(questionElement);
        $("#nextQuestion").text("Επόμενο");
    }

    function showKnockout(knockoutId) {
        var kObj = findKnockoutById(knockoutId);
        var text = kObj ? kObj.reason : "Η διαδικασία τερματίστηκε.";

        const errorEnd = document.createElement("h5");
        errorEnd.className = "govgr-error-summary";
        errorEnd.textContent = text;

        $(".question-container").html(errorEnd);
        hideFormBtns();
    }

    function showSuccess() {
        var text = generatedData.success ? generatedData.success.message : "Επιτυχία!";

        const resultWrapper = document.createElement("div");
        resultWrapper.innerHTML = `<h1 class='answer'>${text}</h1>`;

        $(".question-container").html(resultWrapper);
        hideFormBtns();
    }

    $("#startBtn").click(function () {
        $("#intro").html("");
        $("#languageBtn").hide();
        $("#questions-btns").show();
    });

    $("#nextQuestion").click(function () {
        var selectedValue = $('input[name="question-option"]:checked').val();

        if (selectedValue) {
            var currentQObj = findQuestionById(currentQuestionId);
            var selectedOptionObj = currentQObj.options.find(opt => opt.value === selectedValue);
            var nextStep = selectedOptionObj.next;

            historyStack.push(currentQuestionId);

            if (nextStep === "success") {
                showSuccess();
            } else if (nextStep.startsWith("k")) {
                showKnockout(nextStep);
            } else {
                currentQuestionId = nextStep;
                loadQuestion(currentQuestionId);
            }

        } else {
            alert("Παρακαλώ επιλέξτε μια απάντηση.");
        }
    });

    $("#backButton").click(function () {
        if (historyStack.length > 0) {
            var prevQ = historyStack.pop();
            currentQuestionId = prevQ;
            loadQuestion(currentQuestionId);
        }
    });

    $("#questions-btns").hide();

    getGeneratedQuestions();
    getFaq();

});