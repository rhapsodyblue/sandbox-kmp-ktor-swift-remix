import Presentation
import Shared
import SwiftUI

/// Create / edit form, shown as a sheet. The status picker appears only when editing. Ported from
/// sandbox-swift-axum; validation and saving are the Kotlin `TaskFormViewModel`'s.
struct TaskFormView: View {
    @State private var model: TaskFormModel
    private let onSaved: (TaskItem) -> Void
    @Environment(\.dismiss) private var dismiss
    @FocusState private var focusedField: Field?

    // The fields own their values in SwiftUI state and push each change to the ViewModel. Binding a
    // TextField straight to Kotlin state can break IME composition (Phase 0).
    @State private var title: String
    @State private var description: String
    @State private var status: TaskStatus

    private enum Field { case title, description }

    init(model: TaskFormModel, onSaved: @escaping (TaskItem) -> Void = { _ in }) {
        _model = State(initialValue: model)
        _title = State(initialValue: model.state.title)
        _description = State(initialValue: model.state.descriptionText)
        _status = State(initialValue: model.state.status)
        self.onSaved = onSaved
    }

    var body: some View {
        NavigationStack {
            Form {
                if let formError = model.state.formError {
                    Section {
                        Label(Localized.message(formError), systemImage: "exclamationmark.circle")
                            .foregroundStyle(AppColor.danger)
                            .accessibilityIdentifier("form_error")
                            .appListRow()
                    }
                }

                Section {
                    TextField("e.g. Prepare project proposal", text: $title)
                        .focused($focusedField, equals: .title)
                        .submitLabel(.next)
                        .onSubmit { focusedField = .description }
                        .accessibilityLabel("Task name")
                        .accessibilityHint("Required")
                        .accessibilityIdentifier("task_title")
                        .appListRow()
                } header: {
                    VStack(alignment: .leading, spacing: 12) {
                        // The header is InkSecondary (below); a nested .secondary would fade it and fail the contrast audit.
                        Text(Localized.message(model.viewModel.subtitle))
                            .font(.subheadline)
                        // Plain text: a small red asterisk fails the contrast audit.
                        Text("Task name *")
                            .accessibilityLabel("Task name, required")
                    }
                    .foregroundStyle(AppColor.inkSecondary)
                    .textCase(nil)
                } footer: {
                    VStack(alignment: .leading, spacing: 4) {
                        fieldError(model.state.titleError, id: "title")
                        Text("* Required field")
                            .foregroundStyle(AppColor.inkSecondary)
                    }
                }

                Section {
                    TextField("Add a few details to help you get started...", text: $description, axis: .vertical)
                        .lineLimit(5...10)
                        .focused($focusedField, equals: .description)
                        .accessibilityLabel("Description")
                        .accessibilityHint("Optional")
                        .accessibilityIdentifier("task_description")
                        .appListRow()
                } header: {
                    Text("Description (optional)")
                        .foregroundStyle(AppColor.inkSecondary)
                        .textCase(nil)
                } footer: {
                    fieldError(model.state.descriptionError, id: "description")
                }

                if model.viewModel.isEditing {
                    Section {
                        Picker("Status", selection: $status) {
                            ForEach(TaskStatus.allCases, id: \.self) { status in
                                Text(status.localizedLabel).tag(status)
                            }
                        }
                        .accessibilityIdentifier("task_status")
                        .appListRow()
                    } footer: {
                        fieldError(model.state.statusError, id: "status")
                    }
                }
            }
            .appListBackground()
            .navigationTitle(Localized.message(model.viewModel.navigationTitle))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                        .disabled(model.state.isSubmitting)
                }
            }
            // The submit button is pinned to the bottom, within reach of the
            // thumb; it rides above the keyboard while typing.
            .safeAreaBar(edge: .bottom) {
                Button(action: submit) {
                    Text(
                        model.state.isSubmitting
                            ? String(localized: "Saving…") : Localized.message(model.viewModel.submitLabel)
                    )
                    .frame(maxWidth: .infinity)
                }
                .buttonStyle(.gradient)
                .disabled(model.state.isSubmitting)
                .accessibilityIdentifier("task_submit")
                .padding(.horizontal)
                .padding(.bottom, 8)
            }
            .interactiveDismissDisabled(model.state.isSubmitting)
            .presentationBackground(AppColor.elevated)
            .task { await model.observe() }
            .onChange(of: title) { _, value in model.viewModel.setTitle(value: value) }
            .onChange(of: description) { _, value in model.viewModel.setDescription(value: value) }
            .onChange(of: status) { _, value in model.viewModel.setStatus(value: value) }
            .onChange(of: model.state.savedTask?.id) { _, id in
                guard id != nil, let task = model.state.savedTask else { return }
                dismiss()
                onSaved(task)
            }
            .onChange(of: model.state.formError) { _, message in announce(Localized.message(message)) }
            .onChange(of: model.fieldErrors) { _, errors in
                announce(
                    errors.isEmpty ? nil : errors.values.map { Localized.message($0) }.sorted().joined(separator: " "))
                if errors["title"] != nil { focusedField = .title }
            }
            .onAppear {
                if !model.viewModel.isEditing { focusedField = .title }
            }
        }
    }

    private func submit() {
        // The multi-line description field passes its latest edits to the binding asynchronously,
        // so a quick tap on Save could read stale text. End editing first and let the pending
        // update reach the ViewModel before submitting.
        focusedField = nil
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
        Task {
            await Task.yield()
            model.viewModel.setTitle(value: title)
            model.viewModel.setDescription(value: description)
            model.viewModel.submit()
        }
    }

    /// VoiceOver users hear errors that appear away from the focused control.
    private func announce(_ message: String?) {
        guard let message else { return }
        AccessibilityNotification.Announcement(message).post()
    }

    @ViewBuilder private func fieldError(_ message: String?, id: String) -> some View {
        if let message {
            Text(Localized.message(message))
                .foregroundStyle(AppColor.danger)
                .accessibilityIdentifier("task_\(id)_error")
        }
    }
}

#Preview("Create") {
    TaskFormView(model: TaskFormModel(api: InMemoryTaskApi(sampleData: false), task: nil))
}
