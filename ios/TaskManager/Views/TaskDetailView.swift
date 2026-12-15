import Presentation
import Shared
import SwiftUI

/// One task (ported from sandbox-swift-axum).
struct TaskDetailView: View {
    @State private var model: TaskDetailModel
    let api: any TaskApi
    @Environment(\.dismiss) private var dismiss

    @State private var isEditing = false
    @State private var pendingDeletion: TaskItem?

    init(model: TaskDetailModel, api: any TaskApi) {
        _model = State(initialValue: model)
        self.api = api
    }

    var body: some View {
        content
            .navigationTitle(model.task?.title ?? "")
            .navigationBarTitleDisplayMode(.inline)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(AppColor.ground)
            .toolbarBackground(AppColor.ground, for: .navigationBar, .bottomBar)
            // Actions sit in the bottom toolbar, within reach of the thumb; the
            // spacer keeps Delete away from Edit task.
            .toolbar {
                if let task = model.task {
                    ToolbarItem(placement: .bottomBar) {
                        Button("Delete", systemImage: "trash", role: .destructive) {
                            pendingDeletion = task
                        }
                        .accessibilityLabel("Delete \(task.title)")
                        .disabled(model.isDeleting)
                    }
                    ToolbarSpacer(.flexible, placement: .bottomBar)
                    ToolbarItem(placement: .bottomBar) {
                        Button("Edit task", systemImage: "pencil") { isEditing = true }
                    }
                }
            }
            .task {
                model.viewModel.load()
                await model.observe()
            }
            .sheet(isPresented: $isEditing) {
                if let task = model.task {
                    TaskFormView(model: TaskFormModel(api: api, task: task)) { saved in
                        model.viewModel.taskSaved(task: saved)
                    }
                }
            }
            .deleteConfirmation(task: $pendingDeletion) { _ in model.viewModel.delete() }
            .deleteErrorAlert(model.deleteError) { model.viewModel.dismissDeleteError() }
            .onChange(of: model.isDeleted) { _, deleted in
                if deleted { dismiss() }
            }
    }

    @ViewBuilder private var content: some View {
        switch model.state.sealedType() {
        case .loading:
            ProgressView()
        case .notFound:
            ContentUnavailableView("Task not found.", systemImage: "questionmark.folder")
        case .failed(let failed):
            ErrorStateView(message: failed.value.message, canRetry: failed.value.canRetry) {
                model.viewModel.load()
            }
        case .loaded(let loaded):
            details(loaded.value.task)
        }
    }

    private func details(_ task: TaskItem) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                StatusBadge(status: task.status)
                Text(task.title)
                    .font(.title.bold())
                    .foregroundStyle(AppColor.ink)
                    .accessibilityIdentifier("task_detail_title")
                Text(task.descriptionText ?? String(localized: "No description has been added."))
                    .font(.body)
                    .foregroundStyle(AppColor.inkSecondary)
                    .accessibilityIdentifier("task_detail_description")
            }
            .padding()
            .frame(maxWidth: 640, alignment: .leading)
            .frame(maxWidth: .infinity)
        }
        .refreshable { try? await model.viewModel.refresh() }
    }
}
