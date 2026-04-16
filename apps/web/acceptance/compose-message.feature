Feature: Compose a Canvas inbox message in Janvas
  As a Janvas student
  I want to compose a new inbox message without leaving the wrapper
  So that I can contact people from my Canvas subjects inside the same workflow

  Scenario: Block the send action until the required information is provided
    Given I open the new message screen with at least one active subject
    When I have not selected a recipient
    And I have not filled the subject and the message body
    Then the send action should stay disabled
    When I select a recipient from the current subject
    And I fill the subject and the message body
    Then the send action should become enabled

  Scenario: Send a shared conversation thread
    Given I open the new message screen
    And I keep the delivery mode as shared thread
    When I choose a recipient from the selected subject
    And I fill the subject with "TCC validation"
    And I fill the message body with "Please review the acceptance scenarios."
    And I submit the message
    Then Janvas should open the created conversation
    And I should see a success banner for the sent message
    And I should see the message body in the conversation history

  Scenario: Queue separate private messages
    Given I open the new message screen
    When I switch the delivery mode to separate private messages
    And I choose a recipient from another subject
    And I fill the subject with "UX feedback"
    And I fill the message body with "Please validate the prototype flow."
    And I submit the message
    Then Janvas should return me to the inbox
    And I should see a queued delivery confirmation banner
