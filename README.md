# DOM Explorer Task Manager Application

## Project Overview

This is a Task Manager Application built using only HTML, CSS, and Vanilla JavaScript. The main purpose of this project is to practice DOM Manipulation, Event Handling, Event Delegation, Event Propagation, and Browser Rendering concepts.

Users can create, edit, delete, complete, filter, and sort tasks. The application also includes educational sections that explain important DOM and browser concepts in an interactive way.

## Features

- Add new tasks
- Edit existing tasks
- Delete tasks
- Mark tasks as completed
- Filter tasks (All, Active, Completed)
- Sort tasks by Priority and Due Date
- Drag and Drop task reordering
- Dark Mode / Light Mode
- Local Storage support
- Event Delegation implementation
- Event Bubbling and Capturing demonstration
- Browser Rendering Pipeline explanation
- Responsive design for mobile, tablet, and desktop

## DOM APIs Used

This project uses several important DOM methods:

### createElement()

Used to create task cards and other elements dynamically.

### createTextNode()

Used to add text content inside elements.

### appendChild()

Used to add newly created elements into the DOM.

### removeChild()

Used when deleting a task from the task list.

### insertBefore()

Used to insert new tasks at a specific position.

### replaceChild()

Used while replacing task content during editing.

### cloneNode()

Used to create a copy of existing elements when needed.

## Event Delegation

Instead of adding separate event listeners to every Edit, Delete, and Complete button, I used Event Delegation.

A single event listener is attached to the parent task container. Using `event.target`, the application identifies which button was clicked.

Benefits:

- Better performance
- Less memory usage
- Works automatically for dynamically created tasks
- Cleaner code structure

## Event Propagation

This project demonstrates both Event Bubbling and Event Capturing.

### Event Bubbling

Order:

```text
Inner
Middle
Outer