import { Check, CheckSquare, Loader2, X } from "lucide-react";
import type React from "react";
import {
  useClearTasks,
  useCompleteTask,
  useGetTasks,
} from "../hooks/useQueries";

type Props = {
  onClose: () => void;
};

const TasksOverlay: React.FC<Props> = ({ onClose }) => {
  const { data: tasks, isLoading } = useGetTasks();
  const clearTasks = useClearTasks();
  const completeTask = useCompleteTask();

  return (
    <div
      className="overlay-backdrop"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div
        className="overlay-panel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="overlay-header">
          <div className="flex items-center gap-2">
            <CheckSquare size={18} style={{ color: "var(--brand-pink)" }} />
            <span className="overlay-title">My Tasks</span>
          </div>
          <button
            type="button"
            className="overlay-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="overlay-content">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2
                size={24}
                className="animate-spin"
                style={{ color: "var(--brand-red)" }}
              />
            </div>
          ) : !tasks || tasks.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "32px",
                color: "rgba(255,255,255,0.4)",
                fontSize: "14px",
              }}
            >
              No tasks yet. Say "Add task [your task]" to create one.
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id.toString()}
                className={`task-item ${task.isDone ? "done" : ""}`}
                onClick={() => {
                  if (!task.isDone) {
                    completeTask.mutate(task.id);
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && !task.isDone) {
                    completeTask.mutate(task.id);
                  }
                }}
                aria-label={`Task: ${task.text}. ${task.isDone ? "Completed" : "Click to complete"}`}
              >
                <div className="task-checkbox">
                  {task.isDone && (
                    <Check size={10} color="white" strokeWidth={3} />
                  )}
                </div>
                <span className="task-text">{task.text}</span>
              </div>
            ))
          )}
        </div>

        <div className="overlay-footer">
          {tasks && tasks.length > 0 && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => clearTasks.mutate()}
              disabled={clearTasks.isPending}
            >
              {clearTasks.isPending ? (
                <Loader2 size={14} className="animate-spin inline mr-1" />
              ) : null}
              Clear All
            </button>
          )}
          <button type="button" className="btn-gradient" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TasksOverlay;
