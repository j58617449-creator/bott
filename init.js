const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const adapter = new FileSync(path.join(dbDir, 'db.json'));
const db = low(adapter);

const empleos = [
  // TECNOLOGÍA
  { id:1, titulo:'Desarrollador Full Stack React/Node', empresa:'Telefónica Digital', ciudad:'Madrid', provincia:'Madrid', modalidad:'Híbrido', tipo:'Indefinido', salario_min:35000, salario_max:50000, sector:'Tecnología', descripcion:'Buscamos desarrollador full stack con experiencia en React, Node.js y bases de datos relacionales. Mínimo 3 años de experiencia.', requisitos:['React','Node.js','SQL','Git'], fecha:'2026-05-28', destacado:true, url:'#', logo:'💻' },
  { id:2, titulo:'Data Scientist Senior', empresa:'BBVA Next Technologies', ciudad:'Madrid', provincia:'Madrid', modalidad:'Remoto', tipo:'Indefinido', salario_min:45000, salario_max:65000, sector:'Tecnología', descripcion:'Análisis de grandes volúmenes de datos para producto bancario. Python, ML y visualización de datos.', requisitos:['Python','Machine Learning','SQL','Tableau'], fecha:'2026-05-27', destacado:true, url:'#', logo:'📊' },
  { id:3, titulo:'DevOps Engineer', empresa:'Glovo', ciudad:'Barcelona', provincia:'Barcelona', modalidad:'Híbrido', tipo:'Indefinido', salario_min:40000, salario_max:58000, sector:'Tecnología', descripcion:'Gestión de infraestructura cloud, CI/CD y Kubernetes. Experiencia con AWS o GCP.', requisitos:['Kubernetes','AWS','Docker','Terraform'], fecha:'2026-05-26', destacado:false, url:'#', logo:'🔧' },
  { id:4, titulo:'Product Manager Digital', empresa:'Cabify', ciudad:'Madrid', provincia:'Madrid', modalidad:'Presencial', tipo:'Indefinido', salario_min:38000, salario_max:55000, sector:'Tecnología', descripcion:'Definición de roadmap de producto, análisis de métricas y coordinación con equipos de desarrollo.', requisitos:['Product Management','Analytics','Agile','SQL'], fecha:'2026-05-25', destacado:false, url:'#', logo:'🚀' },
  { id:5, titulo:'UX/UI Designer', empresa:'Santander Global Tech', ciudad:'Boadilla del Monte', provincia:'Madrid', modalidad:'Híbrido', tipo:'Indefinido', salario_min:30000, salario_max:42000, sector:'Tecnología', descripcion:'Diseño de interfaces para apps bancarias. Figma, investigación de usuarios y prototipado.', requisitos:['Figma','UX Research','Prototipado','CSS'], fecha:'2026-05-24', destacado:false, url:'#', logo:'🎨' },
  { id:6, titulo:'Ciberseguridad - Analista SOC', empresa:'Indra Sistemas', ciudad:'Alcobendas', provincia:'Madrid', modalidad:'Presencial', tipo:'Indefinido', salario_min:28000, salario_max:40000, sector:'Tecnología', descripcion:'Monitorización de eventos de seguridad, gestión de incidentes y análisis de amenazas.', requisitos:['SIEM','Splunk','Redes','Seguridad'], fecha:'2026-05-23', destacado:false, url:'#', logo:'🔒' },
  { id:7, titulo:'iOS Developer Swift', empresa:'Wallapop', ciudad:'Barcelona', provincia:'Barcelona', modalidad:'Remoto', tipo:'Indefinido', salario_min:38000, salario_max:54000, sector:'Tecnología', descripcion:'Desarrollo de nuevas features en app iOS con Swift y SwiftUI. Alta disponibilidad y rendimiento.', requisitos:['Swift','SwiftUI','XCode','REST APIs'], fecha:'2026-05-22', destacado:false, url:'#', logo:'📱' },
  { id:8, titulo:'Backend Engineer Python', empresa:'Flywire', ciudad:'Valencia', provincia:'Valencia', modalidad:'Remoto', tipo:'Indefinido', salario_min:42000, salario_max:60000, sector:'Tecnología', descripcion:'Diseño y desarrollo de microservicios en Python. Django, FastAPI y bases de datos distribuidas.', requisitos:['Python','Django','FastAPI','PostgreSQL'], fecha:'2026-05-21', destacado:true, url:'#', logo:'🐍' },

  // SALUD
  { id:9, titulo:'Médico de Atención Primaria', empresa:'Servicio Madrileño de Salud', ciudad:'Madrid', provincia:'Madrid', modalidad:'Presencial', tipo:'Interino', salario_min:36000, salario_max:52000, sector:'Salud', descripcion:'Consulta de atención primaria en centro de salud. Especialidad en medicina familiar y comunitaria.', requisitos:['Medicina','MIR','Medicina Familiar'], fecha:'2026-05-28', destacado:false, url:'#', logo:'🏥' },
  { id:10, titulo:'Enfermero/a UCI', empresa:'Hospital Quirónsalud', ciudad:'Barcelona', provincia:'Barcelona', modalidad:'Presencial', tipo:'Indefinido', salario_min:28000, salario_max:38000, sector:'Salud', descripcion:'Cuidado intensivo de pacientes críticos en UCI polivalente. Turnos rotativos.', requisitos:['Enfermería','UCI','Cuidados críticos'], fecha:'2026-05-27', destacado:false, url:'#', logo:'💊' },
  { id:11, titulo:'Farmacéutico/a Regente', empresa:'Farmacia Privada', ciudad:'Sevilla', provincia:'Sevilla', modalidad:'Presencial', tipo:'Indefinido', salario_min:30000, salario_max:45000, sector:'Salud', descripcion:'Dirección técnica de farmacia comunitaria. Atención al cliente y gestión de stock.', requisitos:['Farmacia','Gestión','Atención al cliente'], fecha:'2026-05-26', destacado:false, url:'#', logo:'⚕️' },
  { id:12, titulo:'Fisioterapeuta Deportivo', empresa:'Real Madrid CF', ciudad:'Madrid', provincia:'Madrid', modalidad:'Presencial', tipo:'Indefinido', salario_min:32000, salario_max:48000, sector:'Salud', descripcion:'Tratamiento y rehabilitación de deportistas de alto rendimiento. Disponibilidad para viajes.', requisitos:['Fisioterapia','Deporte','Rehabilitación'], fecha:'2026-05-25', destacado:true, url:'#', logo:'🏃' },

  // EDUCACIÓN
  { id:13, titulo:'Profesor/a de Matemáticas ESO/Bachiller', empresa:'Colegio Privado Concertado', ciudad:'Madrid', provincia:'Madrid', modalidad:'Presencial', tipo:'Indefinido', salario_min:24000, salario_max:34000, sector:'Educación', descripcion:'Impartición de clases de matemáticas en ESO y Bachillerato. Máster en educación requerido.', requisitos:['Matemáticas','Pedagogía','Máster Educación'], fecha:'2026-05-27', destacado:false, url:'#', logo:'📐' },
  { id:14, titulo:'Profesor de Inglés Nativo', empresa:'British Council España', ciudad:'Barcelona', provincia:'Barcelona', modalidad:'Presencial', tipo:'Indefinido', salario_min:22000, salario_max:30000, sector:'Educación', descripcion:'Clases de inglés para adultos y niños. Nivel nativo o C2 requerido. Titulación CELTA valorada.', requisitos:['Inglés nativo','CELTA','Comunicación'], fecha:'2026-05-26', destacado:false, url:'#', logo:'🇬🇧' },
  { id:15, titulo:'Formador/a Recursos Humanos', empresa:'Adecco Training', ciudad:'Madrid', provincia:'Madrid', modalidad:'Híbrido', tipo:'Indefinido', salario_min:26000, salario_max:38000, sector:'Educación', descripcion:'Diseño e impartición de cursos de RRHH, liderazgo y habilidades directivas.', requisitos:['RRHH','Formación','Presentación'], fecha:'2026-05-24', destacado:false, url:'#', logo:'👥' },

  // FINANZAS
  { id:16, titulo:'Analista Financiero Junior', empresa:'Deloitte España', ciudad:'Madrid', provincia:'Madrid', modalidad:'Híbrido', tipo:'Indefinido', salario_min:28000, salario_max:38000, sector:'Finanzas', descripcion:'Análisis financiero, modelos de valoración y soporte en due diligence de M&A.', requisitos:['Excel avanzado','Finanzas','PowerPoint','CFA valorado'], fecha:'2026-05-28', destacado:false, url:'#', logo:'💰' },
  { id:17, titulo:'Asesor Patrimonial - Banca Privada', empresa:'CaixaBank', ciudad:'Barcelona', provincia:'Barcelona', modalidad:'Presencial', tipo:'Indefinido', salario_min:35000, salario_max:60000, sector:'Finanzas', descripcion:'Gestión de carteras de clientes de alto patrimonio. Certificación EFPA o CFA requerida.', requisitos:['EFPA','Inversiones','Clientes','Fiscalidad'], fecha:'2026-05-27', destacado:true, url:'#', logo:'🏦' },
  { id:18, titulo:'Controller Financiero', empresa:'Inditex', ciudad:'Arteixo', provincia:'A Coruña', modalidad:'Presencial', tipo:'Indefinido', salario_min:38000, salario_max:52000, sector:'Finanzas', descripcion:'Control de gestión, reporting mensual y análisis de desviaciones presupuestarias.', requisitos:['SAP','Excel','Control de gestión','Contabilidad'], fecha:'2026-05-25', destacado:false, url:'#', logo:'📈' },

  // MARKETING
  { id:19, titulo:'Digital Marketing Manager', empresa:'Zara / Inditex', ciudad:'Madrid', provincia:'Madrid', modalidad:'Híbrido', tipo:'Indefinido', salario_min:35000, salario_max:50000, sector:'Marketing', descripcion:'Estrategia de marketing digital, gestión de campañas y análisis de ROI. Google Ads y Meta.', requisitos:['Google Ads','Meta Ads','Analytics','SEO'], fecha:'2026-05-28', destacado:true, url:'#', logo:'📣' },
  { id:20, titulo:'SEO Specialist', empresa:'Idealista', ciudad:'Madrid', provincia:'Madrid', modalidad:'Remoto', tipo:'Indefinido', salario_min:28000, salario_max:42000, sector:'Marketing', descripcion:'Optimización SEO on-page y off-page, análisis de keywords y estrategia de contenidos.', requisitos:['SEO','Ahrefs','Google Search Console','Contenido'], fecha:'2026-05-27', destacado:false, url:'#', logo:'🔍' },
  { id:21, titulo:'Community Manager', empresa:'Banco Santander', ciudad:'Boadilla del Monte', provincia:'Madrid', modalidad:'Híbrido', tipo:'Indefinido', salario_min:22000, salario_max:30000, sector:'Marketing', descripcion:'Gestión de redes sociales corporativas, creación de contenido y atención a comunidad online.', requisitos:['Redes Sociales','Copywriting','Diseño','Analytics'], fecha:'2026-05-26', destacado:false, url:'#', logo:'📲' },

  // LOGÍSTICA
  { id:22, titulo:'Jefe de Almacén', empresa:'Amazon España', ciudad:'San Fernando de Henares', provincia:'Madrid', modalidad:'Presencial', tipo:'Indefinido', salario_min:30000, salario_max:42000, sector:'Logística', descripcion:'Gestión de operaciones de almacén, equipo de 20 personas y KPIs de productividad.', requisitos:['Logística','Gestión equipos','SAP','Excel'], fecha:'2026-05-28', destacado:false, url:'#', logo:'📦' },
  { id:23, titulo:'Repartidor/a Última Milla', empresa:'Correos Express', ciudad:'Varias ciudades', provincia:'Nacional', modalidad:'Presencial', tipo:'Indefinido', salario_min:18000, salario_max:24000, sector:'Logística', descripcion:'Reparto de paquetería en ruta asignada. Carnet de conducir B imprescindible.', requisitos:['Carnet B','Orientación','Resistencia'], fecha:'2026-05-27', destacado:false, url:'#', logo:'🚚' },

  // CONSTRUCCIÓN
  { id:24, titulo:'Arquitecto Técnico / Aparejador', empresa:'Neinor Homes', ciudad:'Madrid', provincia:'Madrid', modalidad:'Presencial', tipo:'Indefinido', salario_min:30000, salario_max:44000, sector:'Construcción', descripcion:'Dirección de ejecución de obra residencial. Certificación BIM valorada.', requisitos:['Arquitectura Técnica','BIM','Autocad','Jefe de obra'], fecha:'2026-05-26', destacado:false, url:'#', logo:'🏗️' },
  { id:25, titulo:'Electricista Industrial', empresa:'Ferrovial Construcción', ciudad:'Bilbao', provincia:'Vizcaya', modalidad:'Presencial', tipo:'Indefinido', salario_min:24000, salario_max:34000, sector:'Construcción', descripcion:'Instalaciones eléctricas en proyectos industriales. Certificado de baja y media tensión.', requisitos:['Electricidad','BT','MT','PRL'], fecha:'2026-05-25', destacado:false, url:'#', logo:'⚡' },

  // HOSTELERÍA
  { id:26, titulo:'Chef de Partida', empresa:'Grupo Meliá Hotels', ciudad:'Palma de Mallorca', provincia:'Baleares', modalidad:'Presencial', tipo:'Temporada', salario_min:20000, salario_max:28000, sector:'Hostelería', descripcion:'Cocina de hotel 5 estrellas. Responsable de partida fría/caliente. Temporada junio-octubre.', requisitos:['Cocina','APPCC','Trabajo en equipo'], fecha:'2026-05-28', destacado:false, url:'#', logo:'👨‍🍳' },
  { id:27, titulo:'Recepcionista de Hotel', empresa:'NH Hotels', ciudad:'Barcelona', provincia:'Barcelona', modalidad:'Presencial', tipo:'Indefinido', salario_min:18000, salario_max:24000, sector:'Hostelería', descripcion:'Check-in/out, atención al cliente y gestión de reservas. Inglés imprescindible, francés valorado.', requisitos:['Inglés','PMS','Atención cliente','Turismo'], fecha:'2026-05-27', destacado:false, url:'#', logo:'🏨' },

  // COMERCIAL
  { id:28, titulo:'Comercial B2B Software', empresa:'Salesforce España', ciudad:'Madrid', provincia:'Madrid', modalidad:'Híbrido', tipo:'Indefinido', salario_min:30000, salario_max:70000, sector:'Comercial', descripcion:'Venta consultiva de soluciones CRM a empresas medianas. Variable muy alto. OTE 70K.', requisitos:['Ventas B2B','CRM','Negociación','Inglés'], fecha:'2026-05-28', destacado:true, url:'#', logo:'💼' },
  { id:29, titulo:'Delegado Comercial Farmacéutico', empresa:'Rovi Laboratorios', ciudad:'Varias ciudades', provincia:'Nacional', modalidad:'Presencial', tipo:'Indefinido', salario_min:28000, salario_max:45000, sector:'Comercial', descripcion:'Visita médica y promoción de productos farmacéuticos. Zona asignada + coche de empresa.', requisitos:['Farmacia','Ventas','Comunicación','Coche propio'], fecha:'2026-05-26', destacado:false, url:'#', logo:'💊' },
  { id:30, titulo:'Teleoperador/a Atención al Cliente', empresa:'Teleperformance', ciudad:'Madrid', provincia:'Madrid', modalidad:'Remoto', tipo:'Indefinido', salario_min:16000, salario_max:20000, sector:'Comercial', descripcion:'Atención telefónica para importante cliente del sector energético. Formación a cargo de la empresa.', requisitos:['Comunicación','Paciencia','Ordenador propio'], fecha:'2026-05-25', destacado:false, url:'#', logo:'📞' },
];

const salariosPorProfesion = [
  { profesion:'Médico especialista', salario_min:40000, salario_max:80000, media:58000, sector:'Salud' },
  { profesion:'Ingeniero de Software Senior', salario_min:45000, salario_max:80000, media:62000, sector:'Tecnología' },
  { profesion:'Data Scientist', salario_min:38000, salario_max:70000, media:52000, sector:'Tecnología' },
  { profesion:'Abogado (5+ años exp.)', salario_min:32000, salario_max:70000, media:48000, sector:'Legal' },
  { profesion:'Analista Financiero', salario_min:28000, salario_max:55000, media:39000, sector:'Finanzas' },
  { profesion:'Product Manager', salario_min:40000, salario_max:70000, media:54000, sector:'Tecnología' },
  { profesion:'Enfermero/a', salario_min:24000, salario_max:40000, media:31000, sector:'Salud' },
  { profesion:'Profesor de Secundaria', salario_min:22000, salario_max:38000, media:29000, sector:'Educación' },
  { profesion:'Comercial B2B', salario_min:20000, salario_max:60000, media:36000, sector:'Comercial' },
  { profesion:'Diseñador UX/UI', salario_min:26000, salario_max:52000, media:37000, sector:'Tecnología' },
  { profesion:'Marketing Manager', salario_min:30000, salario_max:55000, media:41000, sector:'Marketing' },
  { profesion:'Chef / Cocinero', salario_min:16000, salario_max:40000, media:24000, sector:'Hostelería' },
  { profesion:'Electricista', salario_min:18000, salario_max:35000, media:25000, sector:'Construcción' },
  { profesion:'DevOps Engineer', salario_min:42000, salario_max:72000, media:56000, sector:'Tecnología' },
  { profesion:'Fisioterapeuta', salario_min:20000, salario_max:40000, media:28000, sector:'Salud' },
];

db.defaults({
  users: [],
  empleos,
  salarios: salariosPorProfesion,
  favoritos: [],
  historial: [],
}).write();

module.exports = db;
