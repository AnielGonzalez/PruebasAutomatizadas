const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");

const URL = "http://localhost:5500";

async function addTask(driver, title, description, priority, date) {
  await driver.findElement(By.id("task-title")).clear();
  await driver.findElement(By.id("task-title")).sendKeys(title);

  await driver.findElement(By.id("task-description")).clear();
  await driver.findElement(By.id("task-description")).sendKeys(description);

  const prioritySelect = await driver.findElement(By.id("task-priority"));
  await prioritySelect.sendKeys(priority);

  const dateInput = await driver.findElement(By.id("task-date"));
  await dateInput.clear();
  if (date) {
    await dateInput.sendKeys(date);
  }

  await driver.findElement(By.id("submit-btn")).click();

  await driver.sleep(1500);
}

async function getTaskTitles(driver) {
  const elements = await driver.findElements(By.css(".task-title"));
  const titles = [];
  for (let el of elements) {
    titles.push(await el.getText());
  }
  return titles;
}

async function deleteFirstTask(driver) {
  const deleteBtn = await driver.findElement(By.css(".delete-btn"));
  await deleteBtn.click();

  // Confirm alert
  await driver.wait(until.alertIsPresent(), 2000);
  const alert = await driver.switchTo().alert();
  await alert.accept();

  await driver.sleep(1500);
}

async function editFirstTask(driver, newTitle) {
  const editBtn = await driver.findElement(By.css(".edit-btn"));
  await editBtn.click();

  const titleInput = await driver.findElement(By.id("task-title"));
  await titleInput.clear();
  await titleInput.sendKeys(newTitle);

  const updateBtn = await driver.findElement(By.id("update-btn"));
  await updateBtn.click();

  await driver.sleep(1500);
}

describe("Pruebas CRUD Administrador de Tareas", function () {
  this.timeout(30000);

  let driver;

  beforeEach(async () => {
    driver = await new Builder().forBrowser("chrome").build();
    await driver.get(URL);
  });

  afterEach(async () => {
    await driver.quit();
  });

  it("Crear tarea (camino feliz)", async () => {
    await addTask(driver, "Comprar leche", "Leche entera 2L", "alta", "2025-12-31");
    const titles = await getTaskTitles(driver);
    assert(titles.includes("Comprar leche"), "No se creó la tarea");
  });

  it("Intentar crear tarea sin título (prueba negativa)", async () => {
    await addTask(driver, "", "Sin título", "media", "2025-12-31");
    const titles = await getTaskTitles(driver);
    assert(!titles.includes(""), "Se creó tarea sin título");
  });

  it("Editar tarea (camino feliz)", async () => {
    // Primero crea una tarea para editar
    await addTask(driver, "Comprar leche", "Leche entera 2L", "alta", "2025-12-31");
    await editFirstTask(driver, "Comprar pan integral");
    const titles = await getTaskTitles(driver);
    assert(titles.includes("Comprar pan integral"), "No se editó la tarea");
  });

  it("Eliminar tarea (camino feliz)", async () => {
    // Primero crea una tarea para eliminar
    await addTask(driver, "Comprar pan integral", "Pan integral 500g", "media", "2025-12-31");
    await deleteFirstTask(driver);
    const titles = await getTaskTitles(driver);
    assert(!titles.includes("Comprar pan integral"), "No se eliminó la tarea");
  });

  it("Crear tarea sin fecha (prueba de límites)", async () => {
    await addTask(driver, "Tarea sin fecha", "Debe usar fecha actual", "baja", "");
    const titles = await getTaskTitles(driver);
    assert(titles.includes("Tarea sin fecha"), "No se creó la tarea sin fecha");
  });
});
