import Foundation
import Shared

/// `shared`'s and `presentation`'s messages are English (the Kotlin modules are shared with the
/// web app, the server, and a future Android app, where Xcode String Catalogs are not built), and
/// so are the API's. The app translates them here, so the String Catalog extracts every one.
/// Ported from sandbox-swift (`Localized`).
///
/// When the Kotlin modules or the API add or change a message, add or change it here too; an
/// unknown message is shown in English.
nonisolated enum Localized {
    static func message(_ english: String) -> String {
        messages[english] ?? english
    }

    static func message(_ english: String?) -> String? {
        english.map { message($0) }
    }

    private static let messages: [String: String] = [
        // TaskValidator, and the API's validation
        "Title is required": String(localized: "Title is required"),
        "Title must be 200 characters or fewer": String(localized: "Title must be 200 characters or fewer"),
        "Description must be 2000 characters or fewer": String(
            localized: "Description must be 2000 characters or fewer"),
        "Title must be a string": String(localized: "Title must be a string"),
        "Description must be a string": String(localized: "Description must be a string"),
        "Status must be one of TODO, IN_PROGRESS, DONE": String(
            localized: "Status must be one of TODO, IN_PROGRESS, DONE"),
        // Sign-in (the API and InMemoryAuthApi)
        "Email address is required": String(localized: "Email address is required"),
        "Password is required": String(localized: "Password is required"),
        "Try another email address or password.": String(localized: "Try another email address or password."),
        // ApiError.userMessage, userMessageOf
        "Please fix the errors below.": String(localized: "Please fix the errors below."),
        "Task not found.": String(localized: "Task not found."),
        "The server ran into a problem. Please try again.": String(
            localized: "The server ran into a problem. Please try again."),
        "Could not reach the server. Check your connection and try again.": String(
            localized: "Could not reach the server. Check your connection and try again."),
        "The server sent an unexpected response.": String(localized: "The server sent an unexpected response."),
        "An unexpected error occurred.": String(localized: "An unexpected error occurred."),
        "Your session has expired. Please sign in again.": String(
            localized: "Your session has expired. Please sign in again."),
        // TaskFormViewModel
        "Create a task": String(localized: "Create a task"),
        "Edit task": String(localized: "Edit task"),
        "Write it down, then make it happen.": String(localized: "Write it down, then make it happen."),
        "Make changes to keep things up to date.": String(localized: "Make changes to keep things up to date."),
        "Create task": String(localized: "Create task"),
        "Save changes": String(localized: "Save changes"),
    ]
}

extension TaskStatus {
    nonisolated var localizedLabel: String {
        switch self {
        case .TODO: String(localized: "To do")
        case .IN_PROGRESS: String(localized: "In progress")
        case .DONE: String(localized: "Done")
        }
    }
}
