# Cuestionario Minsait de Categorización Regulatoria de IA
# Basado en AI Act (EU) 2024/1689, ISO/IEC 42001-42005, NIST AI RMF

QUESTIONNAIRE_DATA = {
    "startId": "P007_1",  # Classification starts here (inventory questions handled separately)
    "questions": [
        # ============ FINALIDAD DE UTILIZACIÓN ============
        {
            "id": "P007_1",
            "section": "Finalidad de utilización",
            "field": "Ámbito de aplicación del sistema de IA",
            "text": "Señala, entre las siguientes opciones, los dos objetivos más relevantes que se buscan con el uso del sistema de IA",
            "note": "",
            "type": "multi",
            "options": [
                {"value": "1", "label": "Optimización de procesos internos."},
                {"value": "2", "label": "Mejora de los productos y servicios ofrecidos a nuestros clientes."},
                {"value": "3", "label": "Mayor comprensión de nuestros datos."},
                {"value": "4", "label": "Reducción de costes."},
                {"value": "5", "label": "Multiplicación de las capacidades de los empleados en el puesto de trabajo."}
            ],
            "routes": {"default": "P007_2"},
            "risk": "",
            "consequence": ""
        },
        {
            "id": "P007_2",
            "section": "Finalidad de utilización",
            "field": "Ámbito de aplicación del sistema de IA",
            "text": "Selecciona el ámbito de aplicación del sistema de IA.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Biometría."},
                {"value": "2", "label": "Infraestructuras críticas."},
                {"value": "3", "label": "Educación y formación profesional."},
                {"value": "4", "label": "Empleo, gestión de trabajadores y acceso al autoempleo."},
                {"value": "5", "label": "Acceso y disfrute de los servicios privados esenciales y de los servicios y prestaciones públicos."},
                {"value": "6", "label": "Ninguna de las anteriores."}
            ],
            "routes": {"1": "P008_1", "2": "P009_1", "3": "P010_1", "4": "P011_1", "5": "P012_1", "6": "P013"},
            "risk": "",
            "consequence": ""
        },
        # ============ BIOMETRÍA ============
        {
            "id": "P008_1",
            "section": "Finalidad de utilización",
            "field": "Detalle biometría",
            "text": "Selecciona, entre las siguientes opciones, la que mejor se ajusta a la finalidad que tendrá el sistema de IA.",
            "note": "Se consideran «datos biométricos»: datos personales obtenidos a partir de un tratamiento técnico específico, relativos a las características físicas, fisiológicas o conductuales de una persona física que permitan o confirmen la identificación única de dicha persona, como imágenes faciales o datos dactiloscópicos.",
            "type": "single",
            "options": [
                {"value": "1", "label": "El sistema está destinado a identificar a personas físicas que accedan a un determinado espacio: se captan sus datos biométricos, sin participación activa de la persona, y se comparan con los almacenados en una base de datos biométricos de referencia (comparación 1 a n)."},
                {"value": "2", "label": "El sistema está destinado únicamente a ser utilizado para confirmar que una persona física concreta es la persona que afirma ser (comparación 1 a 1)."},
                {"value": "3", "label": "El sistema está destinado a ser utilizado para incluir a las personas en categorías específicas en función de sus datos biométricos."},
                {"value": "4", "label": "El sistema está destinado a ser utilizado para el reconocimiento de emociones o estados físicos, como el dolor o el cansancio."}
            ],
            "routes": {"1": "P008_2", "2": "P013", "3": "P008_4", "4": "P008_5"},
            "risk": "",
            "consequence": "2. Se descarta que el sistema de IA sea de alto riesgo.",
            "risk_determination": {"2": "minimal"}
        },
        {
            "id": "P008_2",
            "section": "Finalidad de utilización",
            "field": "Detalle biometría",
            "text": "¿Las personas que accedan al espacio en el que se desplegará el sistema de IA serán conscientes de que se les identificará de esa manera?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí, se informará expresamente de forma verbal a cada persona en el control de acceso y, además, habrá carteles informativos específicos."},
                {"value": "2", "label": "Sí, se informará mediante la instalación de carteles claramente visibles con una explicación comprensible."},
                {"value": "3", "label": "No, el funcionamiento del sistema de identificación no será visible para las personas que accedan a ese espacio."}
            ],
            "routes": {"default": "P008_3"},
            "risk": "",
            "consequence": ""
        },
        {
            "id": "P008_3",
            "section": "Finalidad de utilización",
            "field": "Detalle biometría",
            "text": "Especifica cómo va a realizarse la identificación biométrica.",
            "note": "Se considera «espacio de acceso público»: cualquier lugar físico, de propiedad privada o pública, al que pueda acceder un número indeterminado de personas físicas, con independencia de que deban cumplirse determinadas condiciones de acceso.",
            "type": "multi",
            "options": [
                {"value": "1", "label": "Se va a realizar en tiempo real: la identificación es en directo o casi en directo."},
                {"value": "2", "label": "Se va a realizar en diferido: los datos se recaban a través de medios legítimos y se almacenan durante un periodo determinado."},
                {"value": "3", "label": "Se va a realizar en espacios de acceso público: puede acceder un número indeterminado de personas."},
                {"value": "4", "label": "Se va a realizar en espacios de acceso restringido: solo puede acceder determinado personal autorizado."}
            ],
            "routes": {"default": "P013"},
            "risk": "1 y 3: Determina que el sistema de IA es de riesgo INACEPTABLE (art.5.1h del RIA). 2 y 4: Determina que el sistema de IA es de ALTO RIESGO (anexo III.1 del RIA).",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_determination": {
                "1,3": "prohibited",
                "1": "high",
                "3": "prohibited",
                "2": "high",
                "4": "high",
                "2,4": "high"
            }
        },
        {
            "id": "P008_4",
            "section": "Finalidad de utilización",
            "field": "Detalle biometría",
            "text": "Explica detalladamente la finalidad para la que se va a realizar esa categorización biométrica.",
            "note": "",
            "type": "text",
            "options": [],
            "routes": {"default": "P013"},
            "risk": "",
            "consequence": "Requiere revisión jurídica.",
            "flags": ["legal_review_required"]
        },
        {
            "id": "P008_5",
            "section": "Finalidad de utilización",
            "field": "Detalle biometría",
            "text": "Señala, entre las siguientes opciones, los elementos que se quieren distinguir o deducir mediante la biometría.",
            "note": "",
            "type": "multi",
            "options": [
                {"value": "1", "label": "Emociones: felicidad, tristeza, indignación, sorpresa, asco, apuro, entusiasmo, vergüenza, desprecio, satisfacción, diversión, etc."},
                {"value": "2", "label": "Intenciones: realizar una determinada acción o tomar una determinada decisión."},
                {"value": "3", "label": "Estados físicos: dolor o cansancio."}
            ],
            "routes": {"1": "END", "2": "END", "3": "P008_6"},
            "risk": "1 y 2: Determina que el sistema de IA es de riesgo INACEPTABLE (art.5.1f del RIA).",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_determination": {"1": "prohibited", "2": "prohibited"}
        },
        {
            "id": "P008_6",
            "section": "Finalidad de utilización",
            "field": "Detalle biometría",
            "text": "¿Sobre quién se va a realizar dicho reconocimiento?",
            "note": "",
            "type": "multi",
            "options": [
                {"value": "1", "label": "Personal de fábrica."},
                {"value": "2", "label": "Conductores."},
                {"value": "3", "label": "Personal de oficina."}
            ],
            "routes": {"default": "P013"},
            "risk": "",
            "consequence": "1 y 2: Sistema puede estar exento. Se necesita revisión jurídica para valorar proporcionalidad. 3: El sistema probablemente no supere el juicio de proporcionalidad.",
            "flags": ["legal_review_required"]
        },
        # ============ INFRAESTRUCTURAS CRÍTICAS ============
        {
            "id": "P009_1",
            "section": "Finalidad de utilización",
            "field": "Detalle infraestructuras críticas",
            "text": "Selecciona, entre las siguientes opciones, la que mejor describe cómo se va a utilizar el sistema de IA en relación con infraestructuras críticas.",
            "note": "Se considera «infraestructura crítica» las infraestructuras estratégicas cuyo funcionamiento es indispensable y no permite soluciones alternativas, por lo que su perturbación o destrucción tendría un grave impacto sobre los servicios esenciales.",
            "type": "single",
            "options": [
                {"value": "1", "label": "El sistema de IA actúa como componente de seguridad de una infraestructura crítica del suministro de gas, calefacción o electricidad."},
                {"value": "2", "label": "El sistema de IA cumple otra finalidad relacionada con la infraestructura crítica."}
            ],
            "routes": {"1": "P009_2", "2": "P013"},
            "risk": "",
            "consequence": "1: Señala que el sistema de IA puede ser de Alto riesgo (anexo III.2 del RIA). 2: El supuesto está fuera de los casos de alto riesgo.",
            "risk_determination": {"2": "limited"}
        },
        {
            "id": "P009_2",
            "section": "Finalidad de utilización",
            "field": "Detalle infraestructuras críticas",
            "text": "Selecciona la opción que mejor describe el funcionamiento del sistema de IA sobre la infraestructura.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "La IA emite predicciones de funcionamiento o recomendaciones de actuación sobre la infraestructura crítica. Su activación requiere de acción humana."},
                {"value": "2", "label": "La IA activa automáticamente controles o medidas de seguridad ante determinados escenarios de riesgo, sin aprobación humana previa."}
            ],
            "routes": {"default": "P013"},
            "risk": "1: El supuesto está fuera de los casos de alto riesgo. 2: Confirma que el sistema de IA es de ALTO RIESGO (anexo III.2 del RIA).",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_determination": {"1": "limited", "2": "high"}
        },
        # ============ EDUCACIÓN Y FORMACIÓN ============
        {
            "id": "P010_1",
            "section": "Finalidad de utilización",
            "field": "Detalle Educación y formación profesional",
            "text": "Indica en qué tipo de formación será utilizado el sistema de IA.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Cursos que forman parte del plan general de formación de la organización."},
                {"value": "2", "label": "Cursos relacionados ofrecidos en centros educativos y de formación profesional."},
                {"value": "3", "label": "Otro tipo de cursos o formación."}
            ],
            "routes": {"1": "P010_3", "2": "P010_2", "3": "P010_3"},
            "risk": "",
            "consequence": ""
        },
        {
            "id": "P010_2",
            "section": "Finalidad de utilización",
            "field": "Detalle Educación y formación profesional",
            "text": "Indica, entre las siguientes opciones, para qué se utilizará el sistema de IA.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Para determinar el acceso o la admisión de personas a centros educativos y de formación profesional."},
                {"value": "2", "label": "Para evaluar los resultados del aprendizaje o para orientar el proceso de aprendizaje."},
                {"value": "3", "label": "Para evaluar el nivel de educación que recibirá una persona o al que podrá acceder."},
                {"value": "4", "label": "Para el seguimiento y la detección de comportamientos prohibidos durante los exámenes."},
                {"value": "5", "label": "El sistema no se utilizará para ninguna de las anteriores opciones."}
            ],
            "routes": {"default": "P010_3"},
            "risk": "1 a 4: La finalidad del sistema de IA es de ALTO RIESGO. 5: La finalidad no es de alto riesgo.",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_determination": {"1": "high", "2": "high", "3": "high", "4": "high", "5": "limited"}
        },
        {
            "id": "P010_3",
            "section": "Finalidad de utilización",
            "field": "Detalle Educación y formación profesional",
            "text": "Explica detalladamente de qué formación se trata y cómo se va a utilizar el sistema de IA.",
            "note": "",
            "type": "text",
            "options": [],
            "routes": {"default": "P014_1"},
            "risk": "",
            "consequence": ""
        },
        # ============ EMPLEO Y GESTIÓN DE TRABAJADORES ============
        {
            "id": "P011_1",
            "section": "Finalidad de utilización",
            "field": "Detalle Empleo, gestión de trabajadores y acceso al autoempleo",
            "text": "Selecciona, entre las siguientes opciones, las categorías de personas sobre las que se utilizará el sistema de IA.",
            "note": "",
            "type": "multi",
            "options": [
                {"value": "1", "label": "Candidatos, todavía no han suscrito contrato laboral."},
                {"value": "2", "label": "Trabajadores, cuyo contrato laboral está vigente."},
                {"value": "3", "label": "Extrabajadores, cuyo contrato laboral se ha extinguido."},
                {"value": "4", "label": "Personas que prestan servicios pero sin relación laboral."}
            ],
            "routes": {"1": "P011_2", "2": "P011_3", "3": "P013", "4": "P013"},
            "risk": "",
            "consequence": ""
        },
        {
            "id": "P011_2",
            "section": "Finalidad de utilización",
            "field": "Detalle Empleo - Candidatos",
            "text": "Selecciona, entre las siguientes opciones, la finalidad para la que se utilizará el sistema de IA.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Para publicar anuncios de empleo, analizar y filtrar las solicitudes de empleo y evaluar a los candidatos."},
                {"value": "2", "label": "Para otra finalidad."}
            ],
            "routes": {"1": "P015_1", "2": "P013"},
            "risk": "1: La finalidad del sistema de IA es de ALTO RIESGO (Anexo III.4a del RIA).",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_determination": {"1": "high", "2": "limited"}
        },
        {
            "id": "P011_3",
            "section": "Finalidad de utilización",
            "field": "Detalle Empleo - Trabajadores",
            "text": "Selecciona, entre las siguientes opciones, la finalidad para la que se utilizará el sistema de IA.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Para tomar decisiones que afecten a las condiciones de la relación laboral con los trabajadores."},
                {"value": "2", "label": "Para tomar decisiones que afecten a la promoción o rescisión de relaciones contractuales."},
                {"value": "3", "label": "Para la asignación de tareas a partir de comportamientos individuales o rasgos personales."},
                {"value": "4", "label": "Para supervisar y evaluar el rendimiento y el comportamiento de los trabajadores."},
                {"value": "5", "label": "Para otra finalidad."}
            ],
            "routes": {"1": "P015_1", "2": "P015_1", "3": "P015_1", "4": "P015_1", "5": "P013"},
            "risk": "1 a 4: La finalidad del sistema de IA es de ALTO RIESGO (Anexo III.4b del RIA).",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_determination": {"1": "high", "2": "high", "3": "high", "4": "high", "5": "limited"}
        },
        # ============ SERVICIOS PÚBLICOS ============
        {
            "id": "P012_1",
            "section": "Finalidad de utilización",
            "field": "Detalle Servicios públicos",
            "text": "¿El sistema de IA será utilizado en nombre de alguna autoridad pública para evaluar la admisibilidad de las personas para beneficiarse de servicios y prestaciones esenciales de asistencia pública?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí."},
                {"value": "2", "label": "No."},
                {"value": "3", "label": "No estoy seguro."}
            ],
            "routes": {"1": "P012_2", "2": "P013", "3": "P012_2"},
            "risk": "",
            "consequence": "1 y 3: Se recomienda revisar el caso en detalle. Es probable que el sistema sea de alto riesgo.",
            "risk_determination": {"1": "high", "3": "high"},
            "flags": ["legal_review_required"]
        },
        {
            "id": "P012_2",
            "section": "Finalidad de utilización",
            "field": "Detalle Servicios públicos",
            "text": "¿En nombre de qué autoridad pública se va a evaluar dicha admisibilidad?",
            "note": "",
            "type": "text",
            "options": [],
            "routes": {"default": "P012_3"},
            "risk": "",
            "consequence": ""
        },
        {
            "id": "P012_3",
            "section": "Finalidad de utilización",
            "field": "Detalle Servicios públicos",
            "text": "¿Qué servicio o prestación se va a evaluar?",
            "note": "",
            "type": "text",
            "options": [],
            "routes": {"default": "P013"},
            "risk": "",
            "consequence": ""
        },
        # ============ DESCRIPCIÓN GENERAL ============
        {
            "id": "P013",
            "section": "Finalidad de utilización",
            "field": "Detalle del Ámbito de aplicación",
            "text": "Describe el ámbito en el que se va a aplicar el sistema de IA y sus resultados de salida.",
            "note": "",
            "type": "text",
            "options": [],
            "routes": {"default": "P014_1"},
            "risk": "",
            "consequence": ""
        },
        # ============ IA GENERATIVA ============
        {
            "id": "P014_1",
            "section": "Finalidad de utilización",
            "field": "IA Generativa",
            "text": "Indica si el sistema de IA tendrá capacidad de generar o manipular todos o alguno de los siguientes contenidos: texto, imágenes, video o audio.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí, todos: texto, imagen, audio o video."},
                {"value": "2", "label": "Sí, texto e imagen."},
                {"value": "3", "label": "Solo texto."},
                {"value": "4", "label": "No, el sistema no es de IA generativa."}
            ],
            "routes": {"1": "P014_2", "2": "P014_2", "3": "P014_2", "4": "P015_1"},
            "risk": "1, 2 y 3: El sistema es de IA generativa. Riesgos de transparencia.",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_flags": {"1": ["generative_ai", "transparency"], "2": ["generative_ai", "transparency"], "3": ["generative_ai", "transparency"]}
        },
        {
            "id": "P014_2",
            "section": "Finalidad de utilización",
            "field": "IA Generativa - Contenido visual",
            "text": "¿La finalidad principal del sistema de IA es la de generar contenidos visuales para acciones de marketing, formación o similares?",
            "note": "",
            "type": "multi",
            "options": [
                {"value": "1", "label": "Sí, se utilizará para generar imágenes visuales (ilustraciones, iconos, prototipos, etc)."},
                {"value": "2", "label": "Sí, se utilizará para generar imágenes de personas reales o ficticias."},
                {"value": "3", "label": "No."}
            ],
            "routes": {"default": "P015_1"},
            "risk": "1: Riesgos de transparencia, posible vulneración de derechos de propiedad intelectual. 2: Riesgos de transparencia, posibilidad de ultrasuplantación (deepfake).",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_flags": {"1": ["ip_risk", "transparency"], "2": ["deepfake_risk", "transparency"]}
        },
        # ============ EXCEPCIONES ART. 6.3 ============
        {
            "id": "P015_1",
            "section": "Finalidad de utilización",
            "field": "Excepciones art.6.3 del RIA",
            "text": "¿El sistema de IA está destinado a realizar únicamente alguna de las siguientes tareas?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Transformar datos no estructurados en datos estructurados."},
                {"value": "2", "label": "Clasificar en categorías los datos recibidos."},
                {"value": "3", "label": "Detectar datos duplicados."},
                {"value": "4", "label": "No, está destinado a abordar otras tareas, que son diferentes o más amplias."}
            ],
            "routes": {"1": "P016_1", "2": "P016_1", "3": "P016_1", "4": "P015_2"},
            "risk": "",
            "consequence": "1, 2 o 3: Es posible que aplique una excepción del art.6.3.",
            "exception_applicable": {"1": True, "2": True, "3": True, "4": False}
        },
        {
            "id": "P015_2",
            "section": "Finalidad de utilización",
            "field": "Excepciones art.6.3 del RIA",
            "text": "¿El sistema de IA está destinado únicamente a mejorar el lenguaje utilizado en documentos ya redactados adaptando el tono o el registro lingüístico?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí, el sistema solo añade mejoras a un trabajo previamente realizado por un humano."},
                {"value": "2", "label": "No, el uso del sistema es distinto o más amplio."}
            ],
            "routes": {"1": "P016_1", "2": "P015_3"},
            "risk": "",
            "consequence": "1: Es posible que aplique una excepción del art.6.3.",
            "exception_applicable": {"1": True, "2": False}
        },
        {
            "id": "P015_3",
            "section": "Finalidad de utilización",
            "field": "Excepciones art.6.3 del RIA",
            "text": "¿El sistema de IA está destinado a detectar patrones de toma de decisiones o desviaciones con respecto a patrones anteriores?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí."},
                {"value": "2", "label": "No, el sistema no tiene ese propósito."}
            ],
            "routes": {"1": "P015_4", "2": "P015_5"},
            "risk": "",
            "consequence": ""
        },
        {
            "id": "P015_4",
            "section": "Finalidad de utilización",
            "field": "Excepciones art.6.3 del RIA",
            "text": "¿El sistema está destinado a sustituir una valoración humana previamente realizada o a influir en ella?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí."},
                {"value": "2", "label": "No, el sistema solo busca llamar la atención sobre posibles incoherencias o anomalías."}
            ],
            "routes": {"1": "P015_5", "2": "P016_1"},
            "risk": "",
            "consequence": "2: Es posible que aplique la excepción del art.6.3.",
            "exception_applicable": {"2": True}
        },
        {
            "id": "P015_5",
            "section": "Finalidad de utilización",
            "field": "Excepciones art.6.3 del RIA",
            "text": "¿El sistema de IA está destinado únicamente a la realización de tareas preparatorias de un proceso?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí, el sistema aporta una solución inteligente para la gestión de archivos (indexación, búsqueda, tratamiento de texto)."},
                {"value": "2", "label": "Sí, el sistema es utilizado únicamente para la traducción de documentos."},
                {"value": "3", "label": "No, el sistema tiene un propósito más amplio."}
            ],
            "routes": {"default": "P016_1"},
            "risk": "1 y 2: Es posible que aplique una excepción del art.6.3. 3: No puede aplicarse ninguna excepción del art.6.3 del RIA. El sistema es de ALTO RIESGO.",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "exception_applicable": {"1": True, "2": True, "3": False},
            "risk_determination": {"3": "high"}
        },
        # ============ PERFILADO ============
        {
            "id": "P016_1",
            "section": "Finalidad de utilización",
            "field": "Elaboración de perfiles",
            "text": "Indica si el sistema efectúa o no la elaboración de perfiles de personas físicas.",
            "note": "Se considera «elaboración de perfiles»: toda forma de tratamiento automatizado de datos personales consistente en utilizar datos personales para evaluar determinados aspectos personales de una persona física.",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí, el sistema de IA efectúa la elaboración de perfiles de personas físicas."},
                {"value": "2", "label": "No se realiza perfilado."}
            ],
            "routes": {"1": "P016_2", "2": "P017_1"},
            "risk": "1: No puede aplicarse ninguna excepción del art.6.3 del RIA. El sistema es de ALTO RIESGO. Tiene implicaciones específicas relativas a la protección de datos.",
            "consequence": "El nivel de riesgo del sistema queda determinado con esta pregunta.",
            "risk_determination": {"1": "high"},
            "risk_flags": {"1": ["profiling", "gdpr_implications"]}
        },
        {
            "id": "P016_2",
            "section": "Finalidad de utilización",
            "field": "Elaboración de perfiles",
            "text": "Señala, entre las siguientes opciones, la forma en la que se realiza la elaboración de perfiles.",
            "note": "",
            "type": "multi",
            "options": [
                {"value": "1", "label": "El perfilado se realiza mediante la asignación de una categoría o puntuación."},
                {"value": "2", "label": "El perfilado se realiza para generar recomendaciones o predicciones personalizadas."},
                {"value": "3", "label": "El perfilado se utiliza para tomar decisiones automatizadas sobre personas."}
            ],
            "routes": {"default": "P016_3"},
            "risk": "",
            "consequence": ""
        },
        {
            "id": "P016_3",
            "section": "Finalidad de utilización",
            "field": "Elaboración de perfiles",
            "text": "Señala si el perfilado se utiliza para evaluar rasgos de personalidad y atributos o características protegidos legalmente.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí."},
                {"value": "2", "label": "No."}
            ],
            "routes": {"default": "P017_1"},
            "risk": "1: Es posible que el sistema esté PROHIBIDO (art.5.1.c del RIA).",
            "consequence": "",
            "risk_determination": {"1": "prohibited"}
        },
        # ============ CONTEXTO DE UTILIZACIÓN ============
        {
            "id": "P017_1",
            "section": "Contexto de utilización",
            "field": "Usuarios finales",
            "text": "Indica quiénes serán los usuarios finales del sistema de IA.",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Usuarios sin conocimientos técnicos."},
                {"value": "2", "label": "Usuarios técnicos o especializados."},
                {"value": "3", "label": "Usuarios no humanos (sistemas automatizados)."}
            ],
            "routes": {"default": "P017_2"},
            "risk": "1: Necesidad de alfabetización. 2: Riesgo de terceros. 3: Necesidad de transparencia y guardarraíles robustos.",
            "consequence": "",
            "risk_flags": {"1": ["literacy_required"], "2": ["third_party_risk"], "3": ["guardrails_required"]}
        },
        {
            "id": "P017_2",
            "section": "Contexto de utilización",
            "field": "Interacción con personas",
            "text": "¿El sistema de IA interactuará directamente con personas físicas?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí, el sistema interactúa directamente con usuarios finales (chatbot, asistente virtual, etc)."},
                {"value": "2", "label": "No, el sistema solo es utilizado internamente por empleados."},
                {"value": "3", "label": "No, el sistema funciona de forma automatizada sin interacción humana directa."}
            ],
            "routes": {"default": "P017_3"},
            "risk": "",
            "consequence": "",
            "risk_flags": {"1": ["transparency_obligation"]}
        },
        {
            "id": "P017_3",
            "section": "Contexto de utilización",
            "field": "Transparencia de uso de IA",
            "text": "¿Las personas que interactúen con el sistema de IA serán informadas de que están interactuando con un sistema de IA?",
            "note": "",
            "type": "single",
            "options": [
                {"value": "1", "label": "Sí, siempre se informará claramente."},
                {"value": "2", "label": "No, no se informará expresamente."},
                {"value": "3", "label": "Depende del contexto."}
            ],
            "routes": {"default": "P018_1"},
            "risk": "2 y 3: Señalan riesgos de transparencia.",
            "consequence": "",
            "risk_flags": {"2": ["transparency_risk"], "3": ["transparency_risk"]}
        },
        # ============ DATOS ============
        {
            "id": "P018_1",
            "section": "Contexto de utilización",
            "field": "Datos de entrada",
            "text": "¿Qué tipo de datos utilizará el sistema de IA como entrada?",
            "note": "",
            "type": "multi",
            "options": [
                {"value": "1", "label": "Datos personales identificativos (nombre, email, etc)."},
                {"value": "2", "label": "Datos personales sensibles (salud, religión, orientación sexual, etc)."},
                {"value": "3", "label": "Datos biométricos."},
                {"value": "4", "label": "Datos financieros o económicos."},
                {"value": "5", "label": "Datos de comportamiento o preferencias."},
                {"value": "6", "label": "Solo datos no personales o agregados."}
            ],
            "routes": {"default": "P018_4"},
            "risk": "",
            "consequence": "",
            "risk_flags": {"2": ["special_category_data"], "3": ["biometric_data"]}
        },
        {
            "id": "P018_4",
            "section": "Contexto de utilización",
            "field": "Origen de los datos",
            "text": "¿De dónde provienen los datos que utilizará el sistema de IA?",
            "note": "",
            "type": "multi",
            "options": [
                {"value": "1", "label": "Datos proporcionados directamente por los usuarios."},
                {"value": "2", "label": "Datos obtenidos de terceros o bases de datos externas."},
                {"value": "3", "label": "Datos generados por el propio sistema."}
            ],
            "routes": {"default": "END"},
            "risk": "1: Riesgos relativos a la protección de datos. 2: Riesgos relativos a la protección de datos, se debe evaluar en detalle. Riesgos de contenido sesgado.",
            "consequence": "",
            "risk_flags": {"1": ["data_protection"], "2": ["data_protection", "bias_risk"]}
        }
    ]
}

# Risk level definitions
RISK_LEVELS = {
    "prohibited": {
        "level": 0,
        "name": "Inaceptable (Prohibido)",
        "color": "#DC2626",
        "description": "El sistema de IA está prohibido bajo el Artículo 5 del AI Act. Su despliegue no está permitido.",
        "obligations": [
            "El sistema NO PUEDE ser desplegado bajo ninguna circunstancia.",
            "Debe documentarse la razón de la prohibición.",
            "Se debe evaluar si existe alguna alternativa que no caiga en prácticas prohibidas."
        ],
        "articles": ["Art. 5 RIA"]
    },
    "high": {
        "level": 1,
        "name": "Alto Riesgo",
        "color": "#F97316",
        "description": "El sistema de IA está clasificado como de alto riesgo según el Anexo III del AI Act.",
        "obligations": [
            "Sistema de gestión de riesgos (Art. 9)",
            "Gobernanza de datos (Art. 10)",
            "Documentación técnica (Art. 11)",
            "Registro automático de eventos (Art. 12)",
            "Transparencia e información a usuarios (Art. 13)",
            "Supervisión humana (Art. 14)",
            "Exactitud, robustez y ciberseguridad (Art. 15)",
            "Declaración de conformidad UE (Art. 47)",
            "Marcado CE (Art. 48)",
            "Registro en base de datos de la UE (Art. 49)"
        ],
        "articles": ["Anexo III", "Arts. 9-15", "Arts. 47-49 RIA"]
    },
    "limited": {
        "level": 2,
        "name": "Riesgo Limitado",
        "color": "#F59E0B",
        "description": "El sistema de IA tiene obligaciones de transparencia específicas.",
        "obligations": [
            "Obligaciones de transparencia (Art. 50)",
            "Información a usuarios sobre interacción con IA",
            "Marcado de contenido generado por IA (si aplica)",
            "Documentación básica del sistema"
        ],
        "articles": ["Art. 50 RIA"]
    },
    "minimal": {
        "level": 3,
        "name": "Riesgo Mínimo",
        "color": "#10B981",
        "description": "El sistema de IA no está sujeto a obligaciones específicas del AI Act, aunque se recomienda seguir buenas prácticas.",
        "obligations": [
            "Se recomienda adhesión voluntaria a códigos de conducta (Art. 95)",
            "Buenas prácticas de documentación",
            "Monitorización del sistema"
        ],
        "articles": ["Art. 95 RIA"]
    }
}

# Applicable regulations based on answers
APPLICABLE_REGULATIONS = {
    "ai_act": "Reglamento (UE) 2024/1689 (AI Act)",
    "gdpr": "Reglamento (UE) 2016/679 (RGPD)",
    "iso_42001": "ISO/IEC 42001 - Sistema de gestión de IA",
    "iso_42005": "ISO/IEC 42005 - Evaluación de impacto de IA",
    "nist_ai_rmf": "NIST AI Risk Management Framework"
}
