import Presentation
import Shared
import SwiftUI

/// Email + password sign-in, with the texts of the Rails sandboxes' login page. Ported from
/// sandbox-swift-axum.
struct SignInView: View {
    @Environment(AuthModel.self) private var auth
    @State private var email = ""
    @State private var password = ""
    @FocusState private var focusedField: Field?

    private enum Field { case email, password }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                header

                if let notice = auth.notice {
                    message(Localized.message(notice), systemImage: "clock.badge.exclamationmark")
                        .accessibilityIdentifier("sign_in_notice")
                }
                if let error = auth.signIn.errorMessage {
                    message(Localized.message(error), systemImage: "exclamationmark.circle")
                        .accessibilityIdentifier("sign_in_error")
                }

                VStack(alignment: .leading, spacing: 16) {
                    field("Email", error: Localized.message(auth.signIn.emailError)) {
                        TextField("you@example.com", text: $email)
                            .textContentType(.username)
                            .keyboardType(.emailAddress)
                            .textInputAutocapitalization(.never)
                            .autocorrectionDisabled()
                            .focused($focusedField, equals: .email)
                            .submitLabel(.next)
                            .onSubmit { focusedField = .password }
                            .accessibilityLabel("Email")
                            .accessibilityIdentifier("sign_in_email")
                    }
                    field("Password", error: Localized.message(auth.signIn.passwordError)) {
                        SecureField("Password", text: $password)
                            .textContentType(.password)
                            .focused($focusedField, equals: .password)
                            .submitLabel(.go)
                            .onSubmit(signIn)
                            .accessibilityLabel("Password")
                            .accessibilityIdentifier("sign_in_password")
                    }
                }
            }
            .padding(24)
            .frame(maxWidth: 420)
            .frame(maxWidth: .infinity)
        }
        // Sign in is pinned to the bottom, within reach of the thumb; it rides
        // above the keyboard while typing.
        .safeAreaBar(edge: .bottom) {
            Button(action: signIn) {
                Text(auth.signIn.isSigningIn ? String(localized: "Signing in…") : String(localized: "Sign in"))
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.gradient)
            .disabled(auth.signIn.isSigningIn)
            .accessibilityIdentifier("sign_in_submit")
            .padding(.horizontal, 24)
            .frame(maxWidth: 420)
            .padding(.bottom, 8)
        }
        .background(AppColor.ground)
        .scrollDismissesKeyboard(.interactively)
        .onAppear { focusedField = .email }
        .onChange(of: auth.signIn) { _, state in
            guard !state.isSigningIn else { return }
            // After a failed attempt, go back to the field to fix.
            if state.emailError != nil {
                focusedField = .email
            } else if state.passwordError != nil || state.errorMessage != nil {
                focusedField = .password
            }
            announce(Localized.message(state.errorMessage))
        }
        .onChange(of: auth.fieldErrors) { _, errors in
            announce(errors.isEmpty ? nil : errors.values.map { Localized.message($0) }.sorted().joined(separator: " "))
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 8) {
            // The shared design system's AppMark symbol (Lucide's "mountain"), not an
            // SF Symbol, so the mark matches the web apps.
            Image("AppMark")
                .resizable()
                .frame(width: 22, height: 22)
                .foregroundStyle(.white)
                .frame(width: 44, height: 44)
                .background(Brand.gradient, in: .rect(cornerRadius: 12))
                .accessibilityHidden(true)
                .padding(.bottom, 8)
            Text("Sign in to Task Manager")
                .font(.title.bold())
                .foregroundStyle(AppColor.ink)
                .accessibilityAddTraits(.isHeader)
            Text("Enter your email and password to continue.")
                .foregroundStyle(AppColor.inkSecondary)
        }
        .padding(.top, 40)
    }

    private func field(
        _ label: LocalizedStringKey, error: String?, @ViewBuilder content: () -> some View
    ) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            // The field itself carries the label for VoiceOver.
            Text(label)
                .font(.footnote.weight(.semibold))
                .foregroundStyle(AppColor.ink)
                .accessibilityHidden(true)
            content()
                .padding(12)
                .background(AppColor.fill, in: .rect(cornerRadius: 10))
            if let error {
                Text(error)
                    .font(.footnote)
                    .foregroundStyle(AppColor.danger)
            }
        }
    }

    private func message(_ text: String, systemImage: String) -> some View {
        Label(text, systemImage: systemImage)
            .font(.subheadline)
            .foregroundStyle(AppColor.danger)
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.red.opacity(0.08), in: .rect(cornerRadius: 10))
    }

    /// VoiceOver users hear errors that appear away from the focused control.
    private func announce(_ message: String?) {
        guard let message else { return }
        AccessibilityNotification.Announcement(message).post()
    }

    private func signIn() {
        focusedField = nil
        auth.viewModel.signIn(email: email, password: password)
    }
}

#Preview {
    SignInView()
        .environment(
            AuthModel(tokens: createTokenManager(auth: createInMemoryAuthApi(), storage: createInMemoryTokenStorage())))
}
