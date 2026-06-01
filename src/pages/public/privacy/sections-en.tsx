export const PrivacySectionsEn = () => (
  <>
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">1. Introduction</h2>
      <p>
        EzTrip (operated by EzTripLabs) is a trip planning platform that helps groups organize trips, manage expenses,
        coordinate events, and collaborate through shared packing lists. This Privacy Policy explains how we collect,
        use, store, and protect your personal information when you use our service.
      </p>
      <p>
        By creating an account or using EzTrip, you agree to the practices described in this policy. If you do not
        agree, please do not use the service.
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">2. Data Controller</h2>
      <p>
        EzTripLabs is the data controller for your personal information. If you have any questions or concerns about
        this policy or your data, you can contact us at{' '}
        <a href="mailto:support@eztripapp.com" className="underline text-foreground">
          support@eztripapp.com
        </a>
        .
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">3. Information We Collect</h2>

      <h3 className="font-medium">3.1 Account Information</h3>
      <p>When you create an account, we collect:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Your name (displayed to trip participants)</li>
        <li>Email address (used for login, notifications, and account recovery)</li>
        <li>A securely hashed password (if you register with email and password)</li>
        <li>An optional avatar image (uploaded or imported from Google)</li>
        <li>Your preferred language (Portuguese or English)</li>
        <li>An avatar color (used as fallback when no image is provided)</li>
      </ul>

      <h3 className="font-medium">3.2 Google Account Information</h3>
      <p>
        If you choose to sign in with Google, we use Google OAuth 2.0 with PKCE (Proof Key for Code Exchange). We
        request only the following scopes:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>openid</strong> — Required for OpenID Connect authentication, allowing us to verify your identity
          through Google
        </li>
        <li>
          <strong>email</strong> — Used to retrieve your email address for account creation and identification
        </li>
        <li>
          <strong>profile</strong> — Used to retrieve your name and profile picture, displayed to trip participants and
          used as your account avatar
        </li>
      </ul>
      <p>
        We do <strong>not</strong> request or access any other Google services. Specifically, we do not access your
        Gmail, Google Drive, Google Calendar, YouTube, Google Photos, Google Contacts, or any other Google API. We do
        not store your Google access or refresh tokens — only the information you authorize us to receive (name, email,
        and profile picture) is stored in our database.
      </p>
      <p>
        You can review and revoke EzTrip's access to your Google account at any time by visiting{' '}
        <a
          href="https://myaccount.google.com/permissions"
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-foreground"
        >
          https://myaccount.google.com/permissions
        </a>
        .
      </p>

      <h3 className="font-medium">3.3 Trip Information</h3>
      <p>When you create or participate in a trip, we collect and store:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Trip name, destination, start and end dates</li>
        <li>Participant list with roles (owner, admin, member)</li>
        <li>Expenses (title, amount, category, currency, payer, and participant assignments)</li>
        <li>Events (name, date, time, location, description, optional external links)</li>
        <li>Packing list items (name, quantity, and assigned members)</li>
        <li>Notifications and comments related to the trip</li>
      </ul>

      <h3 className="font-medium">3.4 Communications</h3>
      <p>We send transactional emails related to your account and trips, including:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Email verification (required to activate your account)</li>
        <li>Password reset emails (when requested)</li>
        <li>Trip invitation notifications</li>
        <li>Other account-related notifications</li>
      </ul>
      <p>
        We do not send marketing or promotional emails. You can manage your notification preferences within the
        application.
      </p>

      <h3 className="font-medium">3.5 Technical Information</h3>
      <p>When you access EzTrip, our servers automatically record technical information, including:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>IP address</li>
        <li>Browser type and version</li>
        <li>Operating system</li>
        <li>Pages visited and timestamps of access</li>
        <li>HTTP request paths, status codes, and response times</li>
      </ul>
      <p>This information is used for service operations, security monitoring, and performance optimization.</p>

      <h3 className="font-medium">3.6 Cookies and Local Storage</h3>
      <p>We use the following storage mechanisms:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>Refresh Token Cookie:</strong> An HTTP-only cookie named <code>refreshToken</code> is set when you log
          in to maintain your session. It is Secure (in production) and SameSite restricted. This cookie is
          automatically removed after 7 days or when you log out.
        </li>
        <li>
          <strong>Local Storage:</strong> A simple flag (<code>eztrip:logged-in</code>) is stored in your browser's
          local storage to remember whether you were previously authenticated. No other data is stored in local storage.
        </li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">4. How We Use Your Information</h2>
      <p>We use the collected information for the following purposes:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>To create and manage your account</li>
        <li>To authenticate you and maintain your session</li>
        <li>To enable trip collaboration between participants</li>
        <li>To send transactional emails (verification, password reset, trip notifications)</li>
        <li>
          To provide AI-powered event suggestions (using Google Gemini) — this feature is only activated when you
          explicitly request it, and only trip destination, dates, and event context are sent to the AI service. No
          personal identifying information is included in these requests.
        </li>
        <li>To improve and secure the service</li>
        <li>To comply with legal obligations</li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">5. Data Sharing and Disclosure</h2>

      <h3 className="font-medium">5.1 Sharing with Trip Participants</h3>
      <p>
        By design, information you add to a trip is visible to other participants of that trip. This includes your name,
        avatar, and any content you create or upload within the trip. Your email address is not directly exposed to
        other participants through the application interface.
      </p>

      <h3 className="font-medium">5.2 Service Providers</h3>
      <p>We use third-party service providers to operate our infrastructure:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>AWS (Amazon Web Services):</strong> Our application is hosted on AWS infrastructure. Data is stored in
          AWS regions. We use Amazon RDS (PostgreSQL), Amazon S3 (file storage), Amazon ElastiCache (caching), and
          Amazon SES (email delivery).
        </li>
        <li>
          <strong>Google (OAuth):</strong> Google is used solely for authentication when you choose to sign in with
          Google.
        </li>
        <li>
          <strong>Google Gemini AI:</strong> Used only for optional event suggestions when you explicitly request them.
          No personal data is shared.
        </li>
      </ul>

      <h3 className="font-medium">5.3 Legal Compliance</h3>
      <p>
        We may disclose your information if required by law, court order, or governmental regulation, or if disclosure
        is necessary to protect our rights, your safety, or the safety of others.
      </p>

      <h3 className="font-medium">5.4 No Sale of Data</h3>
      <p>
        We do <strong>not</strong> sell, rent, or trade your personal information to third parties. Your data is used
        exclusively to provide and improve the EzTrip service.
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">6. Data Security</h2>
      <p>We implement appropriate technical and organizational measures to protect your data:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>All traffic is encrypted using TLS/SSL in transit</li>
        <li>Data at rest is encrypted in PostgreSQL</li>
        <li>Passwords are hashed using strong cryptographic algorithms (never stored in plain text)</li>
        <li>Refresh tokens are stored as SHA-256 hashes</li>
        <li>JWT access tokens have a short expiration (15 minutes)</li>
        <li>OAuth state parameters expire after 10 minutes</li>
        <li>File uploads (avatars) are stored in S3 with presigned URLs that expire after 10 minutes</li>
        <li>Session tokens can be revoked by the user at any time</li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">7. Data Retention</h2>
      <p>We retain your data for the following periods:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>Account data:</strong> Retained for as long as your account is active. When you delete your account,
          your personal data is soft-deleted (marked as inactive).
        </li>
        <li>
          <strong>Refresh tokens:</strong> Automatically expire after 7 days or when you log out.
        </li>
        <li>
          <strong>OAuth state parameters:</strong> Expire after 10 minutes for security.
        </li>
        <li>
          <strong>Cache data:</strong> Automatically expires (5 minutes for participant context, 10 minutes for OAuth
          state).
        </li>
        <li>
          <strong>Server logs:</strong> Retained for a limited period for operational and security purposes before being
          anonymized or deleted.
        </li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">8. Your Rights</h2>
      <p>Depending on your jurisdiction, you may have the following rights regarding your personal data:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>Access:</strong> Request a copy of the personal data we hold about you.
        </li>
        <li>
          <strong>Correction:</strong> Request that we correct inaccurate or incomplete data.
        </li>
        <li>
          <strong>Deletion:</strong> Request deletion of your account and associated data.
        </li>
        <li>
          <strong>Data Portability:</strong> Request a copy of your data in a structured, commonly used format.
        </li>
        <li>
          <strong>Withdraw Consent:</strong> Withdraw consent at any time (this does not affect the lawfulness of
          processing before withdrawal).
        </li>
      </ul>
      <p>
        To exercise any of these rights, contact us at{' '}
        <a href="mailto:support@eztripapp.com" className="underline text-foreground">
          support@eztripapp.com
        </a>
        .
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">9. Account Deletion</h2>
      <p>
        You can delete your account at any time through your profile settings in the application. When you delete your
        account:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Your account is deactivated (soft-deleted)</li>
        <li>All active sessions are revoked</li>
        <li>You are removed from all trip participant lists</li>
        <li>If you were the only owner of a trip, ownership is transferred to another participant</li>
        <li>
          Your personal data is retained in a deactivated state to allow for potential account recovery within a
          reasonable period
        </li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">10. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. We will notify you of material changes through the
        application or via email. The "Last updated" date at the top of this policy indicates when it was last revised.
        Your continued use of the service after changes constitutes acceptance of the updated policy.
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">11. Contact Us</h2>
      <p>
        If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please
        contact us at:
      </p>
      <p>
        <a href="mailto:support@eztripapp.com" className="underline text-foreground">
          support@eztripapp.com
        </a>
      </p>

      <hr className="border-border" />

      <p className="text-sm text-muted-foreground">EzTrip &mdash; Operated by EzTripLabs</p>
    </section>
  </>
)
