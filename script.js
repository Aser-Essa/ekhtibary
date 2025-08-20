// Toggle between small and large scale buttons
const smallBtn = document.getElementById("small-btn");
const largeBtn = document.getElementById("large-btn");

smallBtn.addEventListener("click", () => {
  smallBtn.classList.add("bg-primary", "text-white", "hover:bg-primary/80");
  smallBtn.classList.remove("text-gray-600");
  largeBtn.classList.remove("bg-primary", "text-white", "hover:bg-primary/80");
  largeBtn.classList.add("text-gray-600", "hover:bg-primary");
});

largeBtn.addEventListener("click", () => {
  largeBtn.classList.add("bg-primary", "text-white", "hover:bg-primary/80");
  largeBtn.classList.remove("text-gray-600");
  smallBtn.classList.remove("bg-primary", "text-white", "hover:bg-primary/80");
  smallBtn.classList.add("text-gray-600", "hover:bg-primary");
});

// Add click animation for all buttons
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", function () {
      this.style.transform = "scale(0.98)";
      setTimeout(() => {
        this.style.transform = "scale(1)";
      }, 150);
    });
  });
});

// =======================
// Multiple Choice Section with Delete Feature
// =======================
document.querySelectorAll(".question-container").forEach((container) => {
  const table = container.querySelector(".questionTable");
  if (!table) return;

  const addQuestionBtn = container.querySelector(".addQuestionBtn");
  const editBtn = container.querySelector(".editBtn");
  let isEditing = false;

  // Create delete button (hidden by default)
  const deleteBtn = document.createElement("button");
  deleteBtn.className =
    "deleteBtn hidden px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors";
  deleteBtn.innerHTML =
    '<i class="fa-solid fa-trash text-xs"></i><span class="mr-2">حذف المحدد</span>';

  // Add delete button to the header
  const headerDiv = container.querySelector(".bg-gray-200 .flex");
  headerDiv.appendChild(deleteBtn);

  // Toggle edit/save mode
  editBtn.addEventListener("click", () => {
    isEditing = !isEditing;
    if (isEditing) {
      editBtn.innerHTML =
        '<i class="fa-solid fa-check text-xs "></i><p>حفظ</p>';
    } else {
      editBtn.innerHTML = '<i class="fa-solid fa-pen text-xs"></i><p>تعديل</p>';
      editBtn.classList.remove("bg-green-600", "hover:bg-green-700");
      editBtn.classList.add("bg-primary", "hover:bg-primary/90");
      deleteBtn.classList.add("hidden");
      // Uncheck all checkboxes
      table
        .querySelectorAll(".question-checkbox")
        .forEach((cb) => (cb.checked = false));
    }

    toggleEditMode(isEditing, table, deleteBtn);
  });

  // Delete selected questions
  deleteBtn.addEventListener("click", () => {
    const selectedCheckboxes = table.querySelectorAll(
      ".question-checkbox:checked"
    );
    if (selectedCheckboxes.length === 0) return;

    if (confirm(`هل أنت متأكد من حذف ${selectedCheckboxes.length} سؤال؟`)) {
      selectedCheckboxes.forEach((checkbox) => {
        const questionRow = checkbox.closest(".question-row");
        const choicesRow = questionRow.nextElementSibling;
        questionRow.remove();
        if (choicesRow && choicesRow.classList.contains("choices-row")) {
          choicesRow.remove();
        }
      });

      // Renumber questions
      renumberQuestions(table);
      deleteBtn.classList.add("hidden");
    }
  });

  // Add new question
  addQuestionBtn.addEventListener("click", () => {
    const questionIndex = table.querySelectorAll("tr.question-row").length + 1;
    addMultipleChoiceQuestion(table, questionIndex);

    if (!isEditing) {
      isEditing = true;
      editBtn.innerHTML = '<i class="fa-solid fa-check text-xs"></i><p>حفظ</p>';

      toggleEditMode(true, table, deleteBtn);
    }
  });

  // Show checkboxes initially for existing questions
  showCheckboxes(table);

  // Add checkbox change event to existing checkboxes
  table.querySelectorAll(".question-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      updateDeleteButtonVisibility(container);
    });
  });
});

function addMultipleChoiceQuestion(table, questionIndex) {
  const questionRow = document.createElement("tr");
  questionRow.classList.add("question-row");
  questionRow.innerHTML = `
    <td rowspan="2" class="border-2 font-bold text-xl border-black p-2 text-center w-16 question-number">
      ${questionIndex}
    </td>
    <td colspan="4" class="border-2 text-lg border-black p-2 question">
      <input type="text" class="w-full border rounded px-2 py-1" placeholder="اكتب السؤال هنا"/>
    </td>
    <td rowspan="2" class="border-2 border-black p-2 text-center w-12 checkbox-cell">
      <input type="checkbox" class="question-checkbox w-5 h-5"/>
    </td>
  `;

  const choicesRow = document.createElement("tr");
  choicesRow.classList.add("choices-row");
  choicesRow.innerHTML = `
    ${["أ", "ب", "ج", "د"]
      .map(
        () => `
      <td class="border-2 p-0 choice border-black">
        <label class="flex items-center cursor-pointer">
          <div class="flex items-center justify-center min-h-8 aspect-square">
            <input type="radio" name="q${questionIndex}" class="text-primary border-2 border-black w-4 h-4"/>
          </div>
          <span class="border-r-2 border-black px-2 h-8 flex items-center">
            <input type="text" class="w-full h-6 border my-1 rounded px-2 py-1" placeholder="اختيار"/>
          </span>
        </label>
      </td>
    `
      )
      .join("")}
  `;

  table.appendChild(questionRow);
  table.appendChild(choicesRow);

  // Add checkbox change event
  const checkbox = questionRow.querySelector(".question-checkbox");
  checkbox.addEventListener("change", () => {
    updateDeleteButtonVisibility(table.closest(".question-container"));
  });
}

function showCheckboxes(table) {
  // Show all existing checkboxes
  const checkboxCells = table.querySelectorAll(".checkbox-cell");
  checkboxCells.forEach((cell) => {
    cell.style.display = "table-cell";
    cell.style.visibility = "visible";
  });
}

function toggleEditMode(enable, table, deleteBtn) {
  table.querySelectorAll("td.question, td.choice").forEach((cell) => {
    if (enable) {
      const label = cell.querySelector("label");
      if (label) {
        const textSpan = label.querySelector("span");
        if (textSpan && !textSpan.querySelector("input")) {
          const text = textSpan.textContent.trim();
          textSpan.innerHTML = `<input type="text" class="w-full h-6 border my-1 rounded px-2 py-1" value="${text}" placeholder="اختيار"/>`;
        }
      } else {
        if (!cell.querySelector("input")) {
          const text = cell.textContent.trim();
          cell.innerHTML = `<input type="text" class="w-full border rounded px-2 py-1" value="${text}" placeholder="اكتب السؤال هنا"/>`;
        }
      }
    } else {
      const input = cell.querySelector("input[type=text]");
      if (input) {
        if (cell.querySelector("label")) {
          const span = cell.querySelector("span");
          span.textContent = input.value;
        } else {
          cell.textContent = input.value;
        }
      }
    }
  });

  // 👇 هنا نتحكم في إظهار/إخفاء الـ checkbox
  table.querySelectorAll(".checkbox-cell").forEach((cell) => {
    cell.style.display = enable ? "table-cell" : "none";
  });
}

function renumberQuestions(table) {
  const questionNumbers = table.querySelectorAll(".question-number");
  questionNumbers.forEach((numberCell, index) => {
    numberCell.textContent = index + 1;

    // Update radio button names
    const choicesRow = numberCell.closest("tr").nextElementSibling;
    if (choicesRow) {
      const radios = choicesRow.querySelectorAll("input[type=radio]");
      radios.forEach((radio) => {
        radio.name = `q${index + 1}`;
      });
    }
  });
}

function updateDeleteButtonVisibility(container) {
  const deleteBtn = container.querySelector(".deleteBtn");
  const checkedBoxes = container.querySelectorAll(".question-checkbox:checked");

  if (checkedBoxes.length > 0) {
    deleteBtn.classList.remove("hidden");
  } else {
    deleteBtn.classList.add("hidden");
  }
}

// =======================
// Matching Section with Delete Feature
// =======================
document.querySelectorAll(".question-container").forEach((container) => {
  const matchingTable = container.querySelector(".matchingTable tbody");
  if (!matchingTable) return;

  const addQuestionBtn = container.querySelector(".addQuestionBtn");
  const editBtn = container.querySelector(".editBtn");
  let isEditing = false;

  // Create delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.className =
    "deleteBtn hidden px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors";
  deleteBtn.innerHTML =
    '<i class="fa-solid fa-trash text-xs"></i><span class="mr-2">حذف المحدد</span>';

  const headerDiv = container.querySelector(".bg-gray-200 .flex");
  headerDiv.appendChild(deleteBtn);

  editBtn.addEventListener("click", () => {
    isEditing = !isEditing;
    if (isEditing) {
      editBtn.innerHTML = '<i class="fa-solid fa-check text-xs"></i><p>حفظ</p>';
    } else {
      editBtn.innerHTML = '<i class="fa-solid fa-pen text-xs"></i><p>تعديل</p>';
      editBtn.classList.remove("bg-green-600", "hover:bg-green-700");
      editBtn.classList.add("bg-primary", "hover:bg-primary/90");
      deleteBtn.classList.add("hidden");
      matchingTable
        .querySelectorAll(".matching-checkbox")
        .forEach((cb) => (cb.checked = false));
    }

    toggleMatchingEditMode(isEditing, matchingTable, deleteBtn);
  });

  deleteBtn.addEventListener("click", () => {
    const selectedCheckboxes = matchingTable.querySelectorAll(
      ".matching-checkbox:checked"
    );
    if (selectedCheckboxes.length === 0) return;

    if (confirm(`هل أنت متأكد من حذف ${selectedCheckboxes.length} عنصر؟`)) {
      selectedCheckboxes.forEach((checkbox) => {
        checkbox.closest("tr").remove();
      });

      renumberMatchingRows(matchingTable);
      deleteBtn.classList.add("hidden");
    }
  });

  addQuestionBtn.addEventListener("click", () => {
    const rowIndex = matchingTable.querySelectorAll("tr").length + 1;
    addMatchingRow(matchingTable, rowIndex);

    if (!isEditing) {
      isEditing = true;
      editBtn.innerHTML = '<i class="fa-solid fa-check text-xs"></i><p>حفظ</p>';

      toggleMatchingEditMode(true, matchingTable, deleteBtn);
    }
  });

  // Show checkboxes initially
  showMatchingCheckboxes(matchingTable);

  // Add checkbox change event to existing checkboxes
  matchingTable.querySelectorAll(".matching-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      updateMatchingDeleteButtonVisibility(container);
    });
  });
});

function addMatchingRow(table, rowIndex) {
  const row = document.createElement("tr");
  row.classList.add("matching-row");
  row.innerHTML = `
    <td class="border-2 border-black py-3 px-4 w-3 row-number">${rowIndex}</td>
    <td class="border-2 border-black p-2 groupA">
      <input type="text" class="w-full border rounded px-2 py-1" placeholder="أدخل عبارة من المجموعة (أ)"/>
    </td>
    <td class="w-1/4 text-center"></td>
    <td class="border-2 border-black py-3 px-4 w-3"></td>
    <td class="border-2 border-black p-2 groupB">
      <input type="text" class="w-full border rounded px-2 py-1" placeholder="أدخل عبارة من المجموعة (ب)"/>
    </td>
    <td class="border-2 border-black p-2 text-center w-12 checkbox-cell">
      <input type="checkbox" class="matching-checkbox w-5 h-5"/>
    </td>
  `;
  table.appendChild(row);

  const checkbox = row.querySelector(".matching-checkbox");
  checkbox.addEventListener("change", () => {
    updateMatchingDeleteButtonVisibility(table.closest(".question-container"));
  });
}

function showMatchingCheckboxes(table) {
  const checkboxCells = table.querySelectorAll(".checkbox-cell");
  checkboxCells.forEach((cell) => {
    cell.style.display = "table-cell";
    cell.style.visibility = "visible";
  });
}

function toggleMatchingEditMode(enable, table) {
  table
    .querySelectorAll("td.matching-left, td.matching-right")
    .forEach((cell) => {
      if (enable) {
        if (!cell.querySelector("input")) {
          const text = cell.textContent.trim();
          cell.innerHTML = `<input type="text" class="w-full border rounded px-2 py-1" value="${text}" placeholder="نص"/>`;
        }
      } else {
        const input = cell.querySelector("input");
        if (input) {
          cell.textContent = input.value;
        }
      }
    });

  // ✅ إظهار/إخفاء الـ checkbox
  table.querySelectorAll(".checkbox-cell").forEach((cell) => {
    cell.style.display = enable ? "table-cell" : "none";
  });
}

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const supabaseUrl = "https://oowcjcmdcfitnnsqfohw.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9vd2NqY21kY2ZpdG5uc3Fmb2h3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzA4MTI3MTksImV4cCI6MjA0NjM4ODcxOX0.bx4a1dNx8g-BZX2KWceWBuRlPwAqgxhZ80i7L4K8M7Y";
const supabase = createClient(supabaseUrl, supabaseKey);

async function isOpened() {
  let { data: controll, error } = await supabase
    .from("controll")
    .select("work")
    .single();

  return controll?.work;
}

function renumberMatchingRows(table) {
  const rowNumbers = table.querySelectorAll(".row-number");
  rowNumbers.forEach((numberCell, index) => {
    numberCell.textContent = index + 1;
  });
}

function updateMatchingDeleteButtonVisibility(container) {
  const deleteBtn = container.querySelector(".deleteBtn");
  const checkedBoxes = container.querySelectorAll(".matching-checkbox:checked");

  if (checkedBoxes.length > 0) {
    deleteBtn.classList.remove("hidden");
  } else {
    deleteBtn.classList.add("hidden");
  }
}

// =======================
// True/False Section with Delete Feature
// =======================
document.querySelectorAll(".question-container").forEach((container) => {
  const tfTable = container.querySelector(".trueFalseTable tbody");
  if (!tfTable) return;

  const addQuestionBtn = container.querySelector(".addQuestionBtn");
  const editBtn = container.querySelector(".editBtn");
  let isEditing = false;

  // Create delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.className =
    "deleteBtn hidden px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors";
  deleteBtn.innerHTML =
    '<i class="fa-solid fa-trash text-xs"></i><span class="mr-2">حذف المحدد</span>';

  const headerDiv = container.querySelector(".bg-gray-200 .flex");
  headerDiv.appendChild(deleteBtn);

  editBtn.addEventListener("click", () => {
    isEditing = !isEditing;
    if (isEditing) {
      editBtn.innerHTML = '<i class="fa-solid fa-check text-xs"></i><p>حفظ</p>';
    } else {
      editBtn.innerHTML = '<i class="fa-solid fa-pen text-xs"></i><p>تعديل</p>';
      editBtn.classList.remove("bg-green-600", "hover:bg-green-700");
      editBtn.classList.add("bg-primary", "hover:bg-primary/90");
      deleteBtn.classList.add("hidden");
      tfTable
        .querySelectorAll(".tf-checkbox")
        .forEach((cb) => (cb.checked = false));
    }

    toggleTFEditMode(isEditing, tfTable, deleteBtn);
  });

  deleteBtn.addEventListener("click", () => {
    const selectedCheckboxes = tfTable.querySelectorAll(".tf-checkbox:checked");
    if (selectedCheckboxes.length === 0) return;

    if (confirm(`هل أنت متأكد من حذف ${selectedCheckboxes.length} عبارة؟`)) {
      selectedCheckboxes.forEach((checkbox) => {
        checkbox.closest("tr").remove();
      });

      renumberTFRows(tfTable);
      deleteBtn.classList.add("hidden");
    }
  });

  addQuestionBtn.addEventListener("click", () => {
    const rowIndex = tfTable.querySelectorAll("tr").length + 1;
    addTrueFalseRow(tfTable, rowIndex);

    if (!isEditing) {
      isEditing = true;
      editBtn.innerHTML = '<i class="fa-solid fa-check text-xs"></i><p>حفظ</p>';

      toggleTFEditMode(true, tfTable, deleteBtn);
    }
  });

  // Show checkboxes initially
  showTFCheckboxes(tfTable);

  // Add checkbox change event to existing checkboxes
  tfTable.querySelectorAll(".tf-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      updateTFDeleteButtonVisibility(container);
    });
  });
});

function addTrueFalseRow(table, rowIndex) {
  const row = document.createElement("tr");
  row.classList.add("tf-row");
  row.innerHTML = `
    <td class="border-2 border-black p-2 min-w-[50px] w-[50px] text-center font-bold row-number">${rowIndex}</td>
    <td class="border-2 border-black p-2 sentence">
      <textarea
        rows="1"
        class="w-full border rounded px-2 py-1 resize-none"
        placeholder="أدخل العبارة هنا"
      ></textarea>
    </td>
    <td class="border-2 border-black p-2 min-w-24 text-center w-5"></td>
    <td class="border-2 border-black p-2 text-center w-12 checkbox-cell">
      <input type="checkbox" class="tf-checkbox w-5 h-5"/>
    </td>
  `;
  table.appendChild(row);

  const ta = row.querySelector("textarea");
  autoResize(ta);
  ta.addEventListener("input", () => autoResize(ta));

  const checkbox = row.querySelector(".tf-checkbox");
  checkbox.addEventListener("change", () => {
    updateTFDeleteButtonVisibility(table.closest(".question-container"));
  });
}

function showTFCheckboxes(table) {
  const checkboxCells = table.querySelectorAll(".checkbox-cell");
  checkboxCells.forEach((cell) => {
    cell.style.display = "table-cell";
    cell.style.visibility = "visible";
  });
}

function toggleTFEditMode(enable, table) {
  table.querySelectorAll("td.tf-question, td.tf-choice").forEach((cell) => {
    if (enable) {
      if (!cell.querySelector("input")) {
        const text = cell.textContent.trim();
        cell.innerHTML = `<input type="text" class="w-full border rounded px-2 py-1" value="${text}" placeholder="نص"/>`;
      }
    } else {
      const input = cell.querySelector("input");
      if (input) {
        cell.textContent = input.value;
      }
    }
  });

  // ✅ إظهار/إخفاء الـ checkbox
  table.querySelectorAll(".checkbox-cell").forEach((cell) => {
    cell.style.display = enable ? "table-cell" : "none";
  });
}

function renumberTFRows(table) {
  const rowNumbers = table.querySelectorAll(".row-number");
  rowNumbers.forEach((numberCell, index) => {
    numberCell.textContent = index + 1;
  });
}

function updateTFDeleteButtonVisibility(container) {
  const deleteBtn = container.querySelector(".deleteBtn");
  const checkedBoxes = container.querySelectorAll(".tf-checkbox:checked");

  if (checkedBoxes.length > 0) {
    deleteBtn.classList.remove("hidden");
  } else {
    deleteBtn.classList.add("hidden");
  }
}

// =======================
// Auto-resize for textareas
// =======================
function autoResize(el) {
  el.style.height = "auto";
  el.style.height = el.scrollHeight + "px";
}

document.querySelectorAll("textarea").forEach((ta) => {
  autoResize(ta);
  ta.addEventListener("input", () => autoResize(ta));
});

const observer = new MutationObserver(() => {
  document.querySelectorAll("textarea").forEach((ta) => {
    if (!ta._hasResizeListener) {
      autoResize(ta);
      ta.addEventListener("input", () => autoResize(ta));
      ta._hasResizeListener = true;
    }
  });
});

observer.observe(document.body, { childList: true, subtree: true });

// =======================
// Sentence Section (Calligraphy)
// =======================
document.querySelectorAll(".question-container").forEach((container) => {
  const sentenceEl = container.querySelector(".sentence");
  const editBtn = container.querySelector(".editBtn");
  if (!sentenceEl || !editBtn) return;

  let isEditing = false;

  editBtn.addEventListener("click", () => {
    isEditing = !isEditing;
    if (isEditing) {
      editBtn.innerHTML = '<i class="fa-solid fa-check text-xs"></i><p>حفظ</p>';
    } else {
      editBtn.innerHTML = '<i class="fa-solid fa-pen text-xs"></i><p>تعديل</p>';
      editBtn.classList.remove("bg-green-600", "hover:bg-green-700");
      editBtn.classList.add("bg-primary", "hover:bg-primary/90");
    }

    toggleSentenceEditMode(isEditing, sentenceEl);
  });
});

(async () => {
  const allowed = await isOpened();

  if (!allowed) {
    // if false → clear the page
    document.body.innerHTML = "";
    document.write(
      "<h1 style='text-align:center;color:red;'>Access Closed</h1>"
    );
    return;
  }

  // if true → render normally
  document.body.style.display = "block";
})();

function toggleSentenceEditMode(enable, sentenceEl) {
  if (enable) {
    const text = sentenceEl.textContent.trim();
    const textarea = document.createElement("textarea");
    textarea.className =
      "w-full text-center text-[36px] font-semibold resize-none py-4 font-arabic border-2 border-gray-400 rounded-lg";
    textarea.value = text;
    sentenceEl.innerHTML = "";
    sentenceEl.appendChild(textarea);
  } else {
    const textarea = sentenceEl.querySelector("textarea");
    if (textarea) {
      const newText = textarea.value.trim();
      sentenceEl.innerHTML = newText || "أدخل الجملة هنا";
      sentenceEl.className =
        "sentence text-center text-[36px] px-10 font-semibold pt-4 pb-12 font-arabic";
    }
  }
}

// =======================
// Image Choice Section (checkboxes outside the table)
// =======================

// =======================
// Image Choice Section (checkboxes outside the table)
// =======================

document.querySelectorAll(".question-container").forEach((container) => {
  const tableEl = container.querySelector(".imageChoiceTable");
  const tbody = tableEl?.querySelector("tbody");
  if (!tbody) return;

  const addQuestionBtn = container.querySelector(".addQuestionBtn");
  const editBtn = container.querySelector(".editBtn");
  let isEditing = false;

  // اجعل حاوية المحتوى مرجع تموضع للـ absolute
  const host = tableEl.closest("div");
  if (host && getComputedStyle(host).position === "static") {
    host.style.position = "relative";
  }

  // عمود التشيك بوكس برّا الجدول
  const sideChecks = document.createElement("div");
  sideChecks.className = "image-side-checks";
  Object.assign(sideChecks.style, {
    position: "absolute",
    top: "0",
    left: "0",
    width: "28px",
    pointerEvents: "auto",
    display: "none", // ← مخفي افتراضيًا
  });
  host.appendChild(sideChecks);

  // زرار حذف في الهيدر (جنب زر التعديل)
  const headerBar = container.querySelector(".bg-gray-200");
  const deleteBtn = document.createElement("button");
  deleteBtn.className =
    "deleteBtn hidden px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors ml-2";
  deleteBtn.innerHTML =
    '<i class="fa-solid fa-trash text-xs"></i><span class="mr-2">حذف المحدد</span>';

  if (headerBar && editBtn && !headerBar.querySelector(".deleteBtn")) {
    const rightBox = document.createElement("div");
    rightBox.className = "flex items-center gap-2";
    headerBar.appendChild(rightBox);
    rightBox.appendChild(editBtn);
    rightBox.appendChild(deleteBtn);
  }

  // مصفوفة الأسئلة (كل عنصر: الهيدر + الصف الرئيسي + checkbox)
  let questions = [];

  // ========== الأحداث ==========

  editBtn.addEventListener("click", () => {
    isEditing = !isEditing;
    if (isEditing) {
      editBtn.innerHTML = '<i class="fa-solid fa-check text-xs"></i><p>حفظ</p>';
      sideChecks.style.display = "block";
    } else {
      editBtn.innerHTML = '<i class="fa-solid fa-pen text-xs"></i><p>تعديل</p>';
      editBtn.classList.remove("bg-green-600", "hover:bg-green-700");
      editBtn.classList.add("bg-primary", "hover:bg-primary/90");
      deleteBtn.classList.add("hidden");
      sideChecks.style.display = "none";
      questions.forEach((q) => (q.cb.checked = false));
    }

    toggleImageChoiceEditMode(isEditing, container);
    layoutSideChecks();
    updateDeleteBtnVisibility();
  });

  addQuestionBtn.addEventListener("click", () => {
    const nextLetters = ["أ", "ب", "ج", "د"];

    const headerRow = document.createElement("tr");
    headerRow.className = "image-q-header";
    headerRow.innerHTML = `
      <th colspan="4" class="text-right p-3 border-b-2 border-black editable-header">عنوان السؤال الجديد</th>
    `;
    tbody.appendChild(headerRow);

    const mainRow = document.createElement("tr");
    mainRow.className = "image-q-main";

    nextLetters.forEach((letter) => {
      const td = document.createElement("td");
      td.className = "border-2 border-black text-center choice w-1/4";
      td.innerHTML = `
        <div class="flex items-start gap-2">
          <div class="flex items-center justify-center min-h-8 aspect-square">
            <span>${letter}</span>
          </div>
          <span class="border-r-2 p-4 flex w-full items-end gap-4 border-black">
            <div class="max-w-32 max-h-32 w-full">
              <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDEyOCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik00MCA0MEg4OFY4OEg0MFY0MFoiIHN0cm9rZT0iIzlDQTNBRiIgc3Rya2Utd2lkdGg9IjIiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTUyIDU2TDY0IDY0TDc2IDUyIiBzdHJva2U9IiM5Q0EzQUYiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPgo8L3N2Zz4=" 
                class="object-contain w-full min-h-[128px] max-h-[128px] previewImg"/>
            </div>
            <input type="file" accept="image/*" class="imageUpload hidden"/>
            <button class="changeImgBtn px-2 py-1 mt-2 bg-primary text-white rounded-md">✎</button>
          </span>
        </div>
      `;
      mainRow.appendChild(td);
      attachImageHandlers(td);
    });

    tbody.appendChild(mainRow);

    const { wrapper, cb } = createOutsideCheckbox();
    sideChecks.appendChild(wrapper);

    questions.push({ headerRow, mainRow, cb, wrapper });

    if (!isEditing) {
      isEditing = true;
      editBtn.innerHTML = '<i class="fa-solid fa-check text-xs"></i><p>حفظ</p>';
      sideChecks.style.display = "block";
      toggleImageChoiceEditMode(true, container);
    }

    requestAnimationFrame(() => layoutSideChecks());
  });

  // ✅ الحذف
  deleteBtn.addEventListener("click", () => {
    const toDelete = questions.filter((q) => q.cb.checked);
    if (!toDelete.length) return;

    const ok = confirm("هل أنت متأكد من حذف الأسئلة المحددة؟");
    if (!ok) return;

    toDelete.forEach((q) => {
      q.headerRow?.remove();
      q.mainRow?.remove();
      q.wrapper?.remove();
    });

    rebuildQuestionsFromDOM();
    layoutSideChecks();
    updateDeleteBtnVisibility();
  });

  // بناء المصفوفة عند البداية
  rebuildQuestionsFromDOM();
  layoutSideChecks();

  window.addEventListener("resize", layoutSideChecks);
  tbody.addEventListener(
    "load",
    (e) => {
      if (e.target.tagName === "IMG") layoutSideChecks();
    },
    true
  );

  // ========== دوال مساعدة ==========

  function createOutsideCheckbox() {
    const wrapper = document.createElement("div");
    Object.assign(wrapper.style, {
      position: "absolute",
      left: "0px",
      top: "0px",
    });
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "w-5 h-5 image-row-cb";
    cb.classList.toggle("hidden", !isEditing);
    wrapper.appendChild(cb);

    // ✅ تحديث حالة زر الحذف عند التغيير
    cb.addEventListener("change", updateDeleteBtnVisibility);

    return { wrapper, cb };
  }

  function updateDeleteBtnVisibility() {
    const anyChecked = questions.some((q) => q.cb.checked);
    if (anyChecked) {
      deleteBtn.classList.remove("hidden");
    } else {
      deleteBtn.classList.add("hidden");
    }
  }

  function rebuildQuestionsFromDOM() {
    questions.forEach((q) => q.wrapper.remove());
    questions = [];

    const rows = Array.from(tbody.querySelectorAll("tr"));
    for (let i = 0; i < rows.length; i += 2) {
      const headerRow = rows[i];
      const mainRow = rows[i + 1];
      if (!headerRow || !mainRow) break;

      const { wrapper, cb } = createOutsideCheckbox();
      sideChecks.appendChild(wrapper);
      questions.push({ headerRow, mainRow, cb, wrapper });
    }

    questions.forEach((q) => q.cb.classList.toggle("hidden", !isEditing));
    updateDeleteBtnVisibility();
  }

  function layoutSideChecks() {
    if (!questions.length) return;
    const hostRect = host.getBoundingClientRect();
    const tableRect = tableEl.getBoundingClientRect();

    const columnLeft = tableRect.right - hostRect.left + 8;
    sideChecks.style.left = `${columnLeft}px`;
    sideChecks.style.top = `${tableRect.top - hostRect.top}px`;
    sideChecks.style.height = `${tableRect.height}px`;

    questions.forEach((q) => {
      const r = q.mainRow.getBoundingClientRect();
      const top = r.top - hostRect.top + r.height / 2 - 10;
      q.wrapper.style.top = `${top}px`;
      q.cb.classList.toggle("hidden", !isEditing);
    });
  }

  function attachImageHandlers(cell) {
    const fileInput = cell.querySelector(".imageUpload");
    const previewImg = cell.querySelector(".previewImg");
    const changeBtn = cell.querySelector(".changeImgBtn");

    if (changeBtn && fileInput && previewImg) {
      changeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (!changeBtn.disabled) fileInput.click();
      });

      fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => (previewImg.src = reader.result);
          reader.readAsDataURL(file);
        }
      });

      previewImg.addEventListener("load", layoutSideChecks);
    }
  }

  function toggleImageChoiceEditMode(enable, container) {
    const tableBody = container.querySelector(".imageChoiceTable tbody");

    tableBody.querySelectorAll(".changeImgBtn").forEach((btn) => {
      btn.disabled = !enable;
      btn.classList.toggle("opacity-50", !enable);
    });

    tableBody.querySelectorAll(".editable-header").forEach((th) => {
      if (enable) {
        const currentText = th.textContent.trim();
        th.innerHTML = `<input type="text" class="headerInput w-full border rounded p-1" placeholder="عنوان السؤال" value="${currentText}"/>`;
      } else {
        const input = th.querySelector(".headerInput");
        if (input) {
          th.textContent = input.value.trim() || "عنوان السؤال";
          th.classList.add("editable-header");
        }
      }
    });

    sideChecks.style.display = enable ? "block" : "none";
    questions.forEach((q) => q.cb.classList.toggle("hidden", !enable));
    updateDeleteBtnVisibility();
  }
});

// =======================
// Drag and Drop
// =======================
const questionContainers = document.querySelectorAll(".question-container");

questionContainers.forEach((container) => {
  const dragHandle = container.querySelector(".w-10.h-10");

  container.draggable = false;

  dragHandle.addEventListener("mousedown", () => {
    container.draggable = true;
  });

  dragHandle.addEventListener("mouseup", () => {
    container.draggable = false;
  });

  container.addEventListener("dragstart", (e) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", "");
    container.classList.add("opacity-50");
    window.dragging = container;
  });

  container.addEventListener("dragend", () => {
    container.classList.remove("opacity-50");
    window.dragging = null;
  });

  container.addEventListener("dragover", (e) => {
    e.preventDefault();
    const dragging = window.dragging;
    if (!dragging || dragging === container) return;

    const rect = container.getBoundingClientRect();
    const offset = e.clientY - rect.top;

    if (offset > rect.height / 2) {
      container.after(dragging);
    } else {
      container.before(dragging);
    }
  });
});

// =======================
// زرار الحذف جنب التعديل + إظهار/إخفاء مع وضع التعديل
// =======================
document.querySelectorAll(".question-container").forEach((container) => {
  const headerBar = container.querySelector(".bg-gray-200"); // الهيدر
  if (!headerBar) return;

  const editBtn = container.querySelector(".editBtn");
  if (!editBtn) return;

  // إنشاء زرار الحذف لو مش موجود
  let deleteBtn = container.querySelector(".deleteBtn");
  if (!deleteBtn) {
    deleteBtn = document.createElement("button");
    deleteBtn.className =
      "deleteBtn hidden px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors ml-2";
    deleteBtn.innerHTML =
      '<i class="fa-solid fa-trash text-xs"></i><span class="mr-2">حذف المحدد</span>';
  }

  // إنشاء حاوية الأزرار لو مش موجودة
  let rightBox = headerBar.querySelector(".header-actions");
  if (!rightBox) {
    rightBox = document.createElement("div");
    rightBox.className = "header-actions flex items-center gap-2";
    headerBar.appendChild(rightBox);
  }

  // إضافة الأزرار بالترتيب
  if (!rightBox.contains(editBtn)) rightBox.appendChild(editBtn);
  if (!rightBox.contains(deleteBtn)) rightBox.appendChild(deleteBtn);

  // التحكم في الإظهار/الإخفاء
  let isEditing = false;

  editBtn.addEventListener("click", () => {
    isEditing = !isEditing;

    if (isEditing) {
      editBtn.classList.add("bg-blue-600", "text-white");
      deleteBtn.classList.remove("hidden");
    } else {
      editBtn.classList.remove("bg-blue-600", "text-white");
      deleteBtn.classList.add("hidden");
    }
  });

  // حدث الحذف
  deleteBtn.addEventListener("click", () => {
    container.remove(); // يمسح السؤال كله
  });
});
