// My Account template: /my-account/, /my-account/lost-password/ (frontend-only demo).
import { html } from "../lib/data.js";

export default function accountPage(main) {
  const isLost = location.pathname.includes("lost-password");
  document.title = isLost
    ? "Lost password - Richmond Office Furniture"
    : "My Account - Richmond Office Furniture";

  if (isLost) {
    main.innerHTML = html`<section class="section account-page">
      <div class="container account-container">
        <h1>Lost password</h1>
        <p>
          Lost your password? Please enter your username or email address. You
          will receive a link to create a new password via email.
        </p>
        <form class="account-form" data-validate>
          <div class="gfield">
            <label for="lost-user"
              >Username or email <span class="req">*</span></label
            >
            <input id="lost-user" type="text" name="user_login" required />
          </div>
          <button type="submit" class="button">Reset password</button>
          <p><a href="/my-account/">Back to login</a></p>
        </form>
      </div>
    </section>`;
    return;
  }

  main.innerHTML = html`<section class="section account-page">
    <div class="container">
      <h1>My Account</h1>
      <div class="account-grid">
        <div class="account-col">
          <h2>Login</h2>
          <form class="account-form" data-validate>
            <div class="gfield">
              <label for="login-user"
                >Username or email address <span class="req">*</span></label
              >
              <input id="login-user" type="text" name="username" required />
            </div>
            <div class="gfield">
              <label for="login-pass"
                >Password <span class="req">*</span></label
              >
              <input id="login-pass" type="password" name="password" required />
            </div>
            <button type="submit" class="button">Log in</button>
            <p><a href="/my-account/lost-password/">Lost your password?</a></p>
          </form>
        </div>

        <div class="account-col">
          <h2>Register</h2>
          <form class="account-form" data-validate>
            <div class="gfield">
              <label for="reg-email"
                >Email address <span class="req">*</span></label
              >
              <input id="reg-email" type="email" name="email" required />
            </div>
            <p class="account-note">
              A link to set a new password will be sent to your email address.
            </p>
            <button type="submit" class="button">Register</button>
          </form>
        </div>
      </div>
    </div>
  </section>`;
}
