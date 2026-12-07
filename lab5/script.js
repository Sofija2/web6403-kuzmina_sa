
class SupportRequest {
    constructor(name, email, character, message) {
        this.name = name;
        this.email = email;
        this.character = character;
        this.message = message;
    }
}

const form = document.getElementById("support-form");

if (form) {
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const characterInput = document.getElementById("character");
    const messageInput = document.getElementById("message");
    const consentInput = document.getElementById("consent");
    const statusText = document.getElementById("form-status");

    const validateName = () => {
        const hint = document.getElementById("name-hint");
        if (nameInput.value.trim().length < 2) {
            hint.textContent = "Имя должно содержать минимум 2 символа";
            hint.className = "hint error";
            nameInput.className = "invalid";
            return false;
        } else {
            hint.textContent = "Отлично!";
            hint.className = "hint success";
            nameInput.className = "valid";
            return true;
        }
    };

    const validateEmail = () => {
        const hint = document.getElementById("email-hint");
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regex.test(emailInput.value.trim())) {
            hint.textContent = "Введите корректный email";
            hint.className = "hint error";
            emailInput.className = "invalid";
            return false;
        } else {
            hint.textContent = "Email корректен";
            hint.className = "hint success";
            emailInput.className = "valid";
            return true;
        }
    };

    const validateCharacter = () => {
        const hint = document.getElementById("character-hint");
        if (characterInput.value.trim().length < 2) {
            hint.textContent = "Укажите персонажа (минимум 2 символа)";
            hint.className = "hint error";
            characterInput.className = "invalid";
            return false;
        } else {
            hint.textContent = "Принято";
            hint.className = "hint success";
            characterInput.className = "valid";
            return true;
        }
    };

    const validateMessage = () => {
        const hint = document.getElementById("message-hint");
        if (messageInput.value.trim().length < 10) {
            hint.textContent = "Отзыв слишком короткий (минимум 10 символов)";
            hint.className = "hint error";
            messageInput.className = "invalid";
            return false;
        } else {
            hint.textContent = "Отзыв принят";
            hint.className = "hint success";
            messageInput.className = "valid";
            return true;
        }
    };

    nameInput.addEventListener("input", validateName);
    emailInput.addEventListener("input", validateEmail);
    characterInput.addEventListener("input", validateCharacter);
    messageInput.addEventListener("input", validateMessage);

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isCharValid = validateCharacter();
        const isMessageValid = validateMessage();
        
        const consentHint = document.getElementById("consent-hint");
        let isConsentValid = true;

        if (!consentInput.checked) {
            consentHint.textContent = "Необходимо согласие на обработку данных";
            consentHint.className = "hint error";
            isConsentValid = false;
        } else {
            consentHint.textContent = "";
        }

        if (isNameValid && isEmailValid && isCharValid && isMessageValid && isConsentValid) {
            const request = new SupportRequest(
                nameInput.value.trim(),
                emailInput.value.trim(),
                characterInput.value.trim(),
                messageInput.value.trim()
            );

            statusText.textContent = "Отправка...";
            statusText.style.color = "var(--text-soft)";

            try {
                const today = new Date().toISOString().split('T')[0];

                const response = await fetch("http://localhost:3000/reviews", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        character: request.character,
                        review: request.message,
                        date: today
                    })
                });

                if (!response.ok) throw new Error("Ошибка сервера");

                statusText.textContent = "Отзыв успешно добавлен!";
                statusText.style.color = "#2e8b57";
                form.reset();
                
                document.querySelectorAll('.hint').forEach(el => el.textContent = '');
                document.querySelectorAll('input, textarea').forEach(el => el.className = '');
            } catch (error) {
                statusText.textContent = "Ошибка отправки. Проверьте, запущен ли сервер.";
                statusText.style.color = "var(--accent-bright)";
            }
        }
    });
}


const reviewsBody = document.getElementById("reviews-body");

async function fetchReviews() {
    if (!reviewsBody) return; 

    try {
        const response = await fetch("http://localhost:3000/reviews");
        
        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        
        reviewsBody.innerHTML = "";
        if (data.length === 0) {
            reviewsBody.innerHTML = "<tr><td colspan='3'>Пока нет отзывов</td></tr>";
            return;
        }


        data.reverse().forEach(item => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${item.character}</td>
                <td>${item.review}</td>
                <td>${item.date}</td>
            `;
            reviewsBody.appendChild(row);
        });

    } catch (error) {
        console.error("Ошибка при получении данных:", error);
        reviewsBody.innerHTML = `<tr><td colspan='3' style='color: var(--accent-bright);'>Не удалось загрузить отзывы. Сервер недоступен.</td></tr>`;
    }
}

fetchReviews();
setInterval(fetchReviews, 30000);