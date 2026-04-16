# User Story: Compose a Canvas inbox message in Janvas

As a Janvas student,
I want to compose a new inbox message without leaving the wrapper,
So that I can contact people from my Canvas subjects inside the same workflow.

## Acceptance intent

- The user can choose one active subject before sending a message.
- The recipient list must reflect the selected subject and exclude the current user.
- The send action stays blocked until the user selects at least one recipient and fills both the subject and the message body.
- The user can choose between a shared thread and separate private messages.
- Shared-thread delivery opens the created conversation after a successful send.
- Separate private messages return to the inbox with queued feedback because Canvas may process them asynchronously.
