# ============================================================
# AIGOVOS - PDF GENERATOR FOR TECHNICAL DOCUMENTATION
# ============================================================
# Generates PDF documents following AI Act Annex IV structure
# ============================================================

from fpdf import FPDF
from datetime import datetime
import os
from typing import Dict, Any, Optional

class TechnicalDocPDF(FPDF):
    """Custom PDF class for AI System Technical Documentation"""
    
    def __init__(self):
        super().__init__()
        self.set_auto_page_break(auto=True, margin=15)
        
    def header(self):
        self.set_font('Helvetica', 'B', 10)
        self.set_text_color(100, 100, 100)
        self.cell(0, 10, 'Documentación Técnica - Reglamento IA (UE) 2024/1689', align='C')
        self.ln(5)
        self.set_draw_color(200, 200, 200)
        self.line(10, 20, 200, 20)
        self.ln(10)
    
    def footer(self):
        self.set_y(-15)
        self.set_font('Helvetica', 'I', 8)
        self.set_text_color(128)
        self.cell(0, 10, f'Página {self.page_no()}/{{nb}}', align='C')
    
    def chapter_title(self, num: str, title: str):
        self.set_font('Helvetica', 'B', 14)
        self.set_text_color(0, 82, 147)
        self.cell(0, 10, f'{num}. {title}', ln=True)
        self.set_draw_color(0, 82, 147)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(5)
    
    def section_title(self, title: str):
        self.set_font('Helvetica', 'B', 11)
        self.set_text_color(60, 60, 60)
        self.cell(0, 8, title, ln=True)
        self.ln(2)
    
    def field_label(self, label: str):
        self.set_font('Helvetica', 'B', 10)
        self.set_text_color(80, 80, 80)
        self.cell(0, 6, label, ln=True)
    
    def field_value(self, value: str):
        self.set_font('Helvetica', '', 10)
        self.set_text_color(0, 0, 0)
        if value:
            self.multi_cell(0, 5, value)
        else:
            self.set_text_color(150, 150, 150)
            self.cell(0, 5, '(No especificado)', ln=True)
        self.ln(3)
    
    def add_field(self, label: str, value: Optional[str]):
        self.field_label(label)
        self.field_value(value or '')
    
    def add_list(self, label: str, items: list):
        self.field_label(label)
        if items and len(items) > 0:
            self.set_font('Helvetica', '', 10)
            self.set_text_color(0, 0, 0)
            for item in items:
                if isinstance(item, dict):
                    item_text = item.get('name', str(item))
                else:
                    item_text = str(item)
                self.cell(0, 5, f'  - {item_text}', ln=True)
        else:
            self.set_text_color(150, 150, 150)
            self.cell(0, 5, '(Sin elementos)', ln=True)
        self.ln(3)
    
    def add_table(self, headers: list, rows: list):
        """Add a simple table"""
        self.set_font('Helvetica', 'B', 9)
        self.set_fill_color(240, 240, 240)
        col_width = (190 - 10) / len(headers)
        
        for header in headers:
            self.cell(col_width, 7, header, border=1, fill=True, align='C')
        self.ln()
        
        self.set_font('Helvetica', '', 9)
        for row in rows:
            for cell in row:
                cell_text = str(cell)[:30] if cell else '-'
                self.cell(col_width, 6, cell_text, border=1, align='L')
            self.ln()
        self.ln(5)


def generate_technical_documentation_pdf(system: Dict[str, Any]) -> bytes:
    """
    Generate a PDF document for an AI system following Annex IV structure.
    
    Args:
        system: Dictionary containing the AI system data
        
    Returns:
        PDF file as bytes
    """
    pdf = TechnicalDocPDF()
    pdf.alias_nb_pages()
    pdf.add_page()
    
    # Title Page
    pdf.set_font('Helvetica', 'B', 24)
    pdf.set_text_color(0, 82, 147)
    pdf.ln(30)
    pdf.cell(0, 15, 'DOCUMENTACIÓN TÉCNICA', align='C', ln=True)
    pdf.set_font('Helvetica', 'B', 18)
    pdf.set_text_color(60, 60, 60)
    pdf.cell(0, 10, 'Anexo IV del Reglamento (UE) 2024/1689', align='C', ln=True)
    pdf.ln(20)
    
    pdf.set_font('Helvetica', 'B', 16)
    pdf.set_text_color(0, 0, 0)
    pdf.cell(0, 10, system.get('system_name', 'Sistema de IA'), align='C', ln=True)
    
    pdf.ln(10)
    pdf.set_font('Helvetica', '', 12)
    pdf.set_text_color(80, 80, 80)
    pdf.multi_cell(0, 6, system.get('system_description', ''), align='C')
    
    pdf.ln(30)
    pdf.set_font('Helvetica', '', 10)
    pdf.cell(0, 6, f"Versión del sistema: {system.get('current_version', '1.0')}", align='C', ln=True)
    pdf.cell(0, 6, f"Fecha de generación: {datetime.now().strftime('%d/%m/%Y')}", align='C', ln=True)
    
    # Risk level badge
    risk_level = system.get('risk_level', 'No clasificado')
    risk_labels = {
        'prohibited': 'RIESGO INACEPTABLE (PROHIBIDO)',
        'high': 'ALTO RIESGO',
        'limited': 'RIESGO LIMITADO',
        'minimal': 'RIESGO MÍNIMO'
    }
    pdf.ln(10)
    pdf.set_font('Helvetica', 'B', 12)
    pdf.cell(0, 8, f"Clasificación: {risk_labels.get(risk_level, risk_level)}", align='C', ln=True)
    
    # ============================================================
    # SECTION 1: GENERAL DESCRIPTION
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('1', 'DESCRIPCIÓN GENERAL DEL SISTEMA')
    
    pdf.add_field('Nombre del sistema', system.get('system_name'))
    pdf.add_field('Identificador único', system.get('unique_identifier') or system.get('id'))
    pdf.add_field('Descripción', system.get('system_description'))
    pdf.add_field('Finalidad prevista', system.get('intended_purpose'))
    pdf.add_field('Ámbito de aplicación', system.get('application_domain'))
    
    pdf.section_title('Tipo de Sistema de IA')
    ai_type_labels = {
        'generative': 'IA Generativa',
        'predictive': 'IA Predictiva',
        'rules_based': 'Basado en Reglas',
        'hybrid': 'Híbrido'
    }
    pdf.add_field('Tipo', ai_type_labels.get(system.get('ai_system_type'), system.get('ai_system_type')))
    
    pdf.section_title('Estado del Ciclo de Vida')
    status_labels = {
        'ideation': 'Ideación',
        'development': 'Desarrollo',
        'pilot': 'Piloto',
        'production': 'Producción',
        'retired': 'Retirado'
    }
    pdf.add_field('Estado actual', status_labels.get(system.get('lifecycle_status'), system.get('lifecycle_status')))
    
    # ============================================================
    # SECTION 2: PROVIDER INFO
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('2', 'IDENTIFICACIÓN DEL PROVEEDOR')
    
    pdf.add_field('Razón social', system.get('provider_legal_name'))
    pdf.add_field('Nombre comercial', system.get('provider_commercial_name'))
    pdf.add_field('Domicilio social', system.get('provider_address'))
    pdf.add_field('Datos de contacto', system.get('provider_contact'))
    
    pdf.section_title('Representante Autorizado (si aplica)')
    pdf.add_field('Nombre', system.get('authorized_representative_name'))
    pdf.add_field('Contacto', system.get('authorized_representative_contact'))
    
    pdf.section_title('Responsable del Sistema')
    pdf.add_field('Responsable', system.get('owner_name'))
    pdf.add_field('Email', system.get('owner_email'))
    pdf.add_field('Unidad organizativa', system.get('responsible_unit'))
    
    # ============================================================
    # SECTION 3: AI MODELS
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('3', 'MODELOS DE IA')
    
    models = system.get('ai_models', [])
    if models:
        for i, model in enumerate(models, 1):
            pdf.section_title(f'Modelo {i}: {model.get("name", "Sin nombre")}')
            pdf.add_field('Proveedor del modelo', model.get('provider'))
            pdf.add_field('Versión', model.get('version'))
            pdf.add_field('Arquitectura', model.get('architecture'))
            pdf.add_field('Modalidades de entrada', ', '.join(model.get('input_modalities', [])) or None)
            pdf.add_field('Modalidades de salida', ', '.join(model.get('output_modalities', [])) or None)
            
            # Linked datasets
            dataset_ids = model.get('dataset_ids', [])
            if dataset_ids:
                datasets = system.get('datasets', [])
                linked = [d.get('name') for d in datasets if d.get('id') in dataset_ids]
                pdf.add_list('Datasets vinculados', linked)
            pdf.ln(5)
    else:
        pdf.field_value('No hay modelos registrados')
    
    # ============================================================
    # SECTION 4: DATASETS
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('4', 'CONJUNTOS DE DATOS')
    
    datasets = system.get('datasets', [])
    if datasets:
        purpose_labels = {'training': 'Entrenamiento', 'validation': 'Validación', 'test': 'Prueba'}
        
        for i, ds in enumerate(datasets, 1):
            purpose = purpose_labels.get(ds.get('purpose'), ds.get('purpose'))
            pdf.section_title(f'Dataset {i}: {ds.get("name", "Sin nombre")} ({purpose})')
            pdf.add_field('Tamaño', ds.get('size'))
            pdf.add_field('Características lingüísticas', ds.get('language_characteristics'))
            pdf.add_list('Modalidades', ds.get('modalities', []))
            pdf.ln(3)
    else:
        pdf.field_value('No hay datasets registrados')
    
    # ============================================================
    # SECTION 5: METRICS
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('5', 'MÉTRICAS DE MEDICIÓN')
    
    metrics = system.get('metrics', [])
    if metrics:
        for i, metric in enumerate(metrics, 1):
            pdf.section_title(f'Métrica {i}: {metric.get("name", "Sin nombre")}')
            pdf.add_field('Propósito', metric.get('purpose'))
            pdf.add_field('Umbral de aceptación', metric.get('acceptance_threshold'))
            pdf.add_field('Frecuencia de control', metric.get('frequency'))
            pdf.add_field('Acciones si no se cumple', metric.get('actions_on_failure'))
            pdf.ln(3)
    else:
        pdf.field_value('No hay métricas registradas')
    
    # ============================================================
    # SECTION 6: TESTS
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('6', 'ENSAYOS Y PRUEBAS')
    
    tests = system.get('tests', [])
    if tests:
        for i, test in enumerate(tests, 1):
            pdf.section_title(f'Ensayo {i}: {test.get("name", "Sin nombre")}')
            pdf.add_field('Fase', test.get('phase'))
            pdf.add_field('Versión del sistema', test.get('system_version'))
            pdf.add_field('Descripción funcional', test.get('functional_description'))
            pdf.add_field('Resultado', test.get('result'))
            
            # Linked datasets
            dataset_ids = test.get('dataset_ids', [])
            if dataset_ids:
                all_datasets = system.get('datasets', [])
                linked = [d.get('name') for d in all_datasets if d.get('id') in dataset_ids]
                pdf.add_list('Datasets utilizados', linked)
            
            # Linked metrics
            metric_ids = test.get('metric_ids', [])
            if metric_ids:
                all_metrics = system.get('metrics', [])
                linked = [m.get('name') for m in all_metrics if m.get('id') in metric_ids]
                pdf.add_list('Métricas medidas', linked)
            pdf.ln(3)
    else:
        pdf.field_value('No hay ensayos registrados')
    
    # ============================================================
    # SECTION 7: COMPONENTS
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('7', 'COMPONENTES DEL SISTEMA')
    
    pdf.section_title('Componentes Software')
    sw_components = system.get('software_components', [])
    if sw_components:
        for comp in sw_components:
            pdf.add_field(comp.get('name', 'Sin nombre'), comp.get('description') or f"Versión: {comp.get('version', '-')}")
    else:
        pdf.field_value('No hay componentes software registrados')
    
    pdf.section_title('Componentes Hardware')
    hw_components = system.get('hardware_components', [])
    if hw_components:
        for comp in hw_components:
            pdf.add_field(comp.get('name', 'Sin nombre'), comp.get('description'))
    else:
        pdf.field_value('No hay componentes hardware registrados')
    
    pdf.section_title('Sistemas Externos')
    ext_systems = system.get('external_systems', [])
    if ext_systems:
        for ext in ext_systems:
            pdf.add_field(ext.get('name', 'Sin nombre'), f"Integración: {ext.get('interaction_mechanism', '-')}")
    else:
        pdf.field_value('No hay sistemas externos registrados')
    
    # ============================================================
    # SECTION 8: HUMAN OVERSIGHT
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('8', 'SUPERVISIÓN HUMANA')
    
    oversight_labels = {
        'human_in_loop': 'Human-in-the-loop (humano aprueba cada decisión)',
        'human_on_loop': 'Human-on-the-loop (humano supervisa)',
        'human_out_loop': 'Human-out-of-the-loop (sin supervisión directa)'
    }
    pdf.add_field('Nivel de supervisión', oversight_labels.get(system.get('human_oversight_level'), system.get('human_oversight_level')))
    pdf.add_field('Medidas técnicas', system.get('human_oversight_technical_measures'))
    pdf.add_field('Medidas organizativas', system.get('human_oversight_organizational_measures'))
    pdf.add_field('Configuración de logs', system.get('logging_configuration'))
    
    # ============================================================
    # SECTION 9: CYBERSECURITY
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('9', 'CIBERSEGURIDAD')
    
    pdf.add_field('Plan de ciberseguridad', system.get('cybersecurity_plan'))
    pdf.add_field('Alcance', system.get('cybersecurity_scope'))
    
    pdf.section_title('Vulnerabilidades Identificadas')
    vulnerabilities = system.get('vulnerabilities', [])
    if vulnerabilities:
        for vuln in vulnerabilities:
            severity_labels = {'high': 'Alta', 'medium': 'Media', 'low': 'Baja'}
            severity = severity_labels.get(vuln.get('severity'), vuln.get('severity'))
            pdf.add_field(f"{vuln.get('type', 'Sin tipo')} ({severity})", vuln.get('control_applied'))
    else:
        pdf.field_value('No hay vulnerabilidades registradas')
    
    # ============================================================
    # SECTION 10: PERFORMANCE
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('10', 'RENDIMIENTO DEL SISTEMA')
    
    pdf.add_field('Nivel de precisión', system.get('accuracy_level'))
    pdf.add_field('Nivel de solidez (robustez)', system.get('robustness_level'))
    pdf.add_field('Limitaciones conocidas', system.get('performance_limitations'))
    pdf.add_field('Usos indebidos previsibles', system.get('foreseeable_misuse'))
    
    # ============================================================
    # SECTION 11: BIAS
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('11', 'SESGOS Y DISCRIMINACIÓN')
    
    pdf.add_field('Medidas de detección de sesgos', system.get('bias_detection_measures'))
    pdf.add_field('Medidas de mitigación', system.get('bias_mitigation_measures'))
    pdf.add_field('Efectos discriminatorios potenciales', system.get('discriminatory_effects'))
    
    # ============================================================
    # SECTION 12: STANDARDS
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('12', 'NORMAS ARMONIZADAS APLICADAS')
    
    standards = system.get('harmonized_standards', [])
    if standards:
        for std in standards:
            cert_status = '[Certificado]' if std.get('certification_obtained') else 'En aplicacion'
            pdf.add_field(std.get('name', 'Sin nombre'), f"{std.get('purpose', '')} - {cert_status}")
    else:
        pdf.field_value('No hay normas armonizadas aplicadas')
    
    # ============================================================
    # SECTION 13: CONFORMITY DECLARATION
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('13', 'DECLARACIÓN DE CONFORMIDAD UE')
    
    pdf.add_field('Lugar de la declaración', system.get('conformity_declaration_place'))
    pdf.add_field('Fecha de la declaración', system.get('conformity_declaration_date'))
    pdf.add_field('Firmante', system.get('conformity_declaration_signer'))
    pdf.add_field('Enlace a la declaración', system.get('conformity_declaration_link'))
    pdf.add_field('Entrada en Registro UE', system.get('eu_registry_entry'))
    pdf.add_field('Evaluación de derechos fundamentales', system.get('fundamental_rights_assessment'))
    
    # ============================================================
    # SECTION 14: RISK CLASSIFICATION
    # ============================================================
    pdf.add_page()
    pdf.chapter_title('14', 'CLASIFICACIÓN DE RIESGO')
    
    pdf.add_field('Nivel de riesgo', risk_labels.get(system.get('risk_level'), system.get('risk_level', 'No clasificado')))
    pdf.add_field('Justificación', system.get('risk_justification'))
    pdf.add_list('Normativa aplicable', system.get('applicable_regulations', []))
    pdf.add_list('Obligaciones', system.get('obligations', []))
    
    if system.get('legal_review_required'):
        pdf.set_font('Helvetica', 'B', 10)
        pdf.set_text_color(200, 0, 0)
        pdf.cell(0, 8, '!! REQUIERE REVISION LEGAL', ln=True)
    
    # Return PDF as bytes
    return bytes(pdf.output())
