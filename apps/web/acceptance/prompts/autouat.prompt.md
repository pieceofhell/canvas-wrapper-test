# AutoUAT-style prompt for Janvas

## System

You are an expert assistant specializing in acceptance test generation with Gherkin.
Generate clear, complete, and precise acceptance scenarios from the user story below.
Cover happy paths, state transitions, and relevant validation behavior.
Avoid implementation details that are not observable from the user's point of view.

## User

Generate acceptance tests in Gherkin for this Janvas user story.

User Story Title:
Compose a Canvas inbox message in Janvas

User Story Description:
As a Janvas student, I want to compose a new inbox message without leaving the wrapper, so that I can contact people from my Canvas subjects inside the same workflow. The user must choose a subject, select at least one recipient from that subject, write a subject and a message body, and choose whether the delivery is a shared thread or separate private messages. Shared-thread delivery should open the created conversation after a successful send. Separate private messages should return to the inbox with queued feedback.
