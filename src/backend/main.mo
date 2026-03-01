import Array "mo:core/Array";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";

actor {
  type Task = {
    id : Nat;
    text : Text;
    isDone : Bool;
  };

  module Task {
    public func compare(task1 : Task, task2 : Task) : Order.Order {
      Nat.compare(task1.id, task2.id);
    };
  };

  let notes = Map.empty<Nat, Text>();
  let tasks = Map.empty<Nat, Task>();

  var taskIdCounter = 0;

  // Notes
  public shared ({ caller }) func addNote(note : Text) : async () {
    notes.add(notes.size(), note);
  };

  public query ({ caller }) func getNotes() : async [Text] {
    notes.values().toArray();
  };

  public shared ({ caller }) func clearNotes() : async () {
    notes.clear();
  };

  // Tasks
  public shared ({ caller }) func addTask(taskText : Text) : async () {
    let task : Task = {
      id = taskIdCounter;
      text = taskText;
      isDone = false;
    };
    tasks.add(taskIdCounter, task);
    taskIdCounter += 1;
  };

  public shared ({ caller }) func completeTask(taskId : Nat) : async () {
    switch (tasks.get(taskId)) {
      case (null) { Runtime.trap("Task ID does not exist") };
      case (?task) {
        let completedTask : Task = { task with isDone = true };
        tasks.add(taskId, completedTask);
      };
    };
  };

  public query ({ caller }) func getTasks() : async [Task] {
    tasks.values().toArray().sort();
  };

  public shared ({ caller }) func clearTasks() : async () {
    tasks.clear();
  };
};
