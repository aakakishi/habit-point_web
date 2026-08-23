import './style.css'

// 1. interface（インターフェース）で、習慣データの形を決めます。
//    Habit型のデータには、次の4つの値が必ず必要になります。
interface Habit {
  id: number
  name: string
  points: number
  emoji: string
}

// 2. Habit[] は「Habit型のデータを入れる配列」という意味です。
const habits: Habit[] = [
  { id: 1, name: '水を1杯飲む', points: 10, emoji: '💧' },
  { id: 2, name: '10分運動する', points: 20, emoji: '🏃' },
  { id: 3, name: '本を5ページ読む', points: 15, emoji: '📖' },
]

// 3. let は、あとから値を変更する変数に使います。
let totalPoints: number = 0
let completedCount: number = 0

// HTML要素を安全に取得するための関数です。
// 要素がなければ、そのまま処理を続けずにエラーで知らせます。
function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)

  if (element === null) {
    throw new Error(`${selector} が見つかりません`)
  }

  return element
}

// <HTMLDivElement> を付けると、取得した要素の型が明確になります。
const app = getElement<HTMLDivElement>('#app')

app.innerHTML = `
  <main class="container">
    <header class="hero">
      <p class="eyebrow">TypeScript 入門サンプル</p>
      <h1>Habit Points</h1>
      <p class="description">今日できた習慣をクリックして、ポイントを貯めよう。</p>
    </header>

    <section class="summary" aria-label="今日の記録">
      <div>
        <span class="summary-label">合計ポイント</span>
        <strong><span id="total-points">0</span> pt</strong>
      </div>
      <div>
        <span class="summary-label">達成した習慣</span>
        <strong><span id="completed-count">0</span> / ${habits.length}</strong>
      </div>
    </section>

    <section>
      <h2>今日の習慣</h2>
      <div id="habit-list" class="habit-list"></div>
    </section>

    <p id="message" class="message" aria-live="polite">
      習慣を1つ選んでみましょう。
    </p>

    <button id="reset-button" class="reset-button" type="button">
      記録をリセット
    </button>
  </main>
`

const habitList = getElement<HTMLDivElement>('#habit-list')
const totalPointsElement = getElement<HTMLSpanElement>('#total-points')
const completedCountElement = getElement<HTMLSpanElement>('#completed-count')
const messageElement = getElement<HTMLParagraphElement>('#message')
const resetButton = getElement<HTMLButtonElement>('#reset-button')

// 4. 引数と戻り値にも型を書けます。
//    この関数はHabitを受け取り、HTMLButtonElementを返します。
function createHabitButton(habit: Habit): HTMLButtonElement {
  const button = document.createElement('button')

  button.type = 'button'
  button.className = 'habit-card'
  button.dataset.habitId = String(habit.id)
  button.innerHTML = `
    <span class="habit-emoji" aria-hidden="true">${habit.emoji}</span>
    <span class="habit-name">${habit.name}</span>
    <span class="habit-points">+${habit.points} pt</span>
  `

  // クリックされたら、その習慣のポイントを加算します。
  button.addEventListener('click', () => {
    completeHabit(habit, button)
  })

  return button
}

// void は「値を返さない関数」という意味です。
function completeHabit(habit: Habit, button: HTMLButtonElement): void {
  totalPoints += habit.points
  completedCount += 1

  button.disabled = true
  button.classList.add('is-completed')
  button.querySelector<HTMLSpanElement>('.habit-points')!.textContent = '達成 ✓'

  updateSummary()
  messageElement.textContent = `「${habit.name}」を達成！ ${habit.points}ポイント獲得しました。`
}

function updateSummary(): void {
  totalPointsElement.textContent = String(totalPoints)
  completedCountElement.textContent = String(completedCount)
}

function resetHabits(): void {
  totalPoints = 0
  completedCount = 0
  updateSummary()

  // querySelectorAllで取得した複数のボタンを、forEachで1つずつ元に戻します。
  document.querySelectorAll<HTMLButtonElement>('.habit-card').forEach((button) => {
    const habitId = Number(button.dataset.habitId)
    const habit = habits.find((item) => item.id === habitId)

    button.disabled = false
    button.classList.remove('is-completed')

    if (habit !== undefined) {
      button.querySelector<HTMLSpanElement>('.habit-points')!.textContent = `+${habit.points} pt`
    }
  })

  messageElement.textContent = '記録をリセットしました。もう一度挑戦できます。'
}

// 5. 配列の各データから、習慣ボタンを1つずつ作ります。
habits.forEach((habit) => {
  habitList.append(createHabitButton(habit))
})

resetButton.addEventListener('click', resetHabits)
