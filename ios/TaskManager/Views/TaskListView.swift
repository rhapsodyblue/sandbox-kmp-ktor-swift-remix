import Presentation
import Shared
import SwiftUI

/// The task list with the account menu (ported from sandbox-swift-axum).
struct TaskListView: View {
    @Environment(AuthModel.self) private var auth
    let model: TaskListModel
    let api: any TaskApi
    /// Called with a task created from this screen.
    let onCreated: (TaskItem) -> Void

    @State private var isCreating = false
    @State private var pendingDeletion: TaskItem?

    var body: some View {
        List {
            Section {
                if case .loaded(let loaded) = model.state.sealedType() {
                    if let refreshError = loaded.value.refreshError {
                        // A refresh failed: keep the previous list and offer a retry.
                        ErrorRow(message: refreshError) { model.viewModel.load() }
                            .appListRow()
                    }
                    ForEach(loaded.value.tasks, id: \.id) { task in
                        NavigationLink(value: task.id) {
                            TaskRow(task: task)
                        }
                        .appListRow()
                        .swipeActions {
                            Button("Delete", systemImage: "trash", role: .destructive) {
                                pendingDeletion = task
                            }
                            .accessibilityLabel("Delete \(task.title)")
                        }
                    }
                }
            } header: {
                Text("Create and manage your tasks.")
                    .foregroundStyle(AppColor.inkSecondary)
                    .textCase(nil)
            }
        }
        .appListBackground()
        .accessibilityIdentifier("tasks")
        .overlay { overlay }
        .navigationTitle("Tasks")
        // Actions sit in the bottom toolbar, within reach of the thumb.
        .toolbar {
            ToolbarItem(placement: .bottomBar) { accountMenu }
            ToolbarSpacer(.flexible, placement: .bottomBar)
            ToolbarItem(placement: .bottomBar) {
                // Toolbar buttons get the OS's glass; the gradient is for in-content actions.
                Button("New task", systemImage: "plus") { isCreating = true }
            }
        }
        .task {
            model.viewModel.load()
            await model.observe()
        }
        .refreshable { try? await model.viewModel.refresh() }
        .sheet(isPresented: $isCreating) {
            TaskFormView(model: TaskFormModel(api: api, task: nil), onSaved: onCreated)
        }
        .deleteConfirmation(task: $pendingDeletion) { task in
            model.viewModel.delete(id: task.id)
        }
        .deleteErrorAlert(model.deleteError) { model.viewModel.dismissDeleteError() }
    }

    /// "Signed in as EMAIL (admin)" and Sign out, like the web app's sidebar. Signing
    /// out can be undone, so it is not red (the design system's rule).
    private var accountMenu: some View {
        Menu {
            if let user = auth.user {
                Section(
                    user.isAdmin
                        ? String(localized: "Signed in as \(user.signInName) (admin)")
                        : String(localized: "Signed in as \(user.signInName)")
                ) {
                    Button("Sign out", systemImage: "rectangle.portrait.and.arrow.right") {
                        auth.viewModel.signOut()
                    }
                }
            }
        } label: {
            Label("Account", systemImage: "person.crop.circle")
        }
        .accessibilityIdentifier("account_menu")
    }

    @ViewBuilder private var overlay: some View {
        switch model.state.sealedType() {
        case .loading:
            ProgressView()
        case .empty:
            ContentUnavailableView {
                Label("No tasks yet", systemImage: "checklist")
            } description: {
                Text("Create a task to get started.")
            } actions: {
                Button("Create task") { isCreating = true }
                    .buttonStyle(.gradient)
            }
        case .failed(let failed):
            ErrorStateView(message: failed.value.message, canRetry: failed.value.canRetry) {
                model.viewModel.load()
            }
        case .loaded:
            EmptyView()
        }
    }
}

private struct TaskRow: View {
    let task: TaskItem

    var body: some View {
        HStack(alignment: .center, spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(task.title)
                    .font(.body.weight(.medium))
                    .foregroundStyle(AppColor.ink)
                    .lineLimit(2)
                if let description = task.descriptionText {
                    Text(description)
                        .font(.caption)
                        .foregroundStyle(AppColor.inkSecondary)
                        .lineLimit(1)
                }
            }
            Spacer(minLength: 0)
            StatusBadge(status: task.status)
        }
        .accessibilityElement(children: .combine)
    }
}

private struct ErrorRow: View {
    let message: String
    let retry: () -> Void

    var body: some View {
        HStack {
            Label(Localized.message(message), systemImage: "exclamationmark.circle")
                .font(.footnote)
                .foregroundStyle(AppColor.danger)
            Spacer()
            Button("Retry", action: retry)
                .font(.footnote)
        }
    }
}

#Preview {
    let api = InMemoryTaskApi(sampleData: true)
    NavigationStack {
        TaskListView(model: TaskListModel(api: api), api: api) { _ in }
    }
    .environment(
        AuthModel(tokens: createTokenManager(auth: createInMemoryAuthApi(), storage: createInMemoryTokenStorage())))
}
