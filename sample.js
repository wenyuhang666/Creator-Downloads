;(() => {
  const frame = document.querySelector("#window")
  const chapters = document.querySelector(".chapters")
  const palettes = document.querySelector(".palettes")
  const focus = document.querySelector("#focus")
  const breath = document.querySelector("#breath")
  if (breath) {
    breath.hidden = false
    breath.addEventListener("click", () => {
      const enabled = frame.toggleAttribute("data-breath")
      breath.setAttribute("aria-pressed", String(enabled))
    })
  }
  const sections = Array.from(frame.querySelectorAll("article section"))
  function select(group, action) {
    const buttons = Array.from(group.querySelectorAll("button"))
    for (const [index, button] of buttons.entries()) {
      button.addEventListener("click", () => {
        for (const item of buttons) item.setAttribute("aria-pressed", String(item === button))
        action(index, button)
      })
    }
    group.hidden = false
  }
  select(chapters, (index) => {
    sections.forEach((section, i) => {
      section.hidden = i !== index
    })
  })
  select(palettes, (_, button) => {
    frame.dataset.theme = button.dataset.skin
  })
  focus.hidden = false
  focus.addEventListener("click", () => {
    chapters.hidden = !chapters.hidden
    focus.setAttribute("aria-pressed", String(chapters.hidden))
    focus.querySelector("span").textContent = chapters.hidden ? "退出专注" : "专注写作"
  })
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && chapters.hidden) focus.click()
  })
})()
