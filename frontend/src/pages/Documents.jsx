import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useCaseAPI, docAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  FileText,
  Sparkles,
  Download,
  Copy,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Clock,
  Eye,
} from 'lucide-react';
import { formatDate, formatDateTime } from '../lib/utils';
import { toast } from 'sonner';

const DOCUMENT_TYPES = [
  { id: 'ficha_caso_uso', label: 'Ficha de Caso de Uso', description: 'Documentación técnica del sistema' },
  { id: 'evaluacion_riesgos', label: 'Informe de Riesgos', description: 'Evaluación detallada de riesgos' },
  { id: 'informe_conformidad', label: 'Informe de Conformidad', description: 'Cumplimiento normativo AI Act' },
];

export const Documents = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const useCaseId = searchParams.get('useCase');
  
  const [useCases, setUseCases] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedUseCase, setSelectedUseCase] = useState(useCaseId || '');
  const [selectedType, setSelectedType] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generatedDoc, setGeneratedDoc] = useState(null);
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedUseCase) {
      fetchDocuments();
    }
  }, [selectedUseCase]);

  const fetchData = async () => {
    try {
      const res = await useCaseAPI.list();
      setUseCases(res.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const res = await docAPI.list(selectedUseCase);
      setDocuments(res.data);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const handleGenerate = async () => {
    if (!selectedUseCase || !selectedType || !title) {
      toast.error('Completa todos los campos');
      return;
    }

    setGenerating(true);
    try {
      const res = await docAPI.generate({
        use_case_id: selectedUseCase,
        document_type: selectedType,
        title: title,
      });
      
      setGeneratedDoc(res.data);
      setViewMode('preview');
      toast.success('Documento generado correctamente');
      fetchDocuments();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al generar documento');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedDoc?.content || '');
    toast.success('Contenido copiado al portapapeles');
  };

  const handleDownload = () => {
    const blob = new Blob([generatedDoc?.content || ''], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generatedDoc?.title || 'documento'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="documents-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-[Manrope]">Documentación</h1>
          <p className="text-zinc-400 mt-1">
            Genera y gestiona documentación de gobernanza con IA
          </p>
        </div>
      </div>

      {viewMode === 'preview' && generatedDoc ? (
        // Document Preview
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setViewMode('list')}
              className="text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </div>

          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl text-white font-[Manrope]">
                    {generatedDoc.title}
                  </CardTitle>
                  <CardDescription className="text-zinc-400 mt-1">
                    {DOCUMENT_TYPES.find(t => t.id === generatedDoc.document_type)?.label} · 
                    v{generatedDoc.version} · {formatDateTime(generatedDoc.created_at)}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleCopy} className="border-zinc-700">
                    <Copy className="w-4 h-4 mr-2" />
                    Copiar
                  </Button>
                  <Button onClick={handleDownload} className="bg-blue-500 hover:bg-blue-600">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-zinc-300 bg-zinc-800/50 p-6 rounded-lg border border-zinc-700/50 overflow-auto max-h-[600px]">
                  {generatedDoc.content}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        // Generator & List View
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Generator */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                Generar Documento con IA
              </CardTitle>
              <CardDescription className="text-zinc-400">
                Genera documentación automática basada en tus casos de uso
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-zinc-300">Caso de Uso</Label>
                <Select value={selectedUseCase} onValueChange={setSelectedUseCase}>
                  <SelectTrigger className="form-input" data-testid="usecase-select">
                    <SelectValue placeholder="Selecciona un caso de uso" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {useCases.map((uc) => (
                      <SelectItem key={uc.id} value={uc.id}>
                        {uc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Tipo de Documento</Label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="form-input" data-testid="doctype-select">
                    <SelectValue placeholder="Selecciona el tipo" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {DOCUMENT_TYPES.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        <div>
                          <p>{type.label}</p>
                          <p className="text-xs text-zinc-500">{type.description}</p>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Título del Documento</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Ficha técnica - Chatbot ATC"
                  className="form-input"
                  data-testid="title-input"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={generating || !selectedUseCase || !selectedType || !title}
                className="w-full bg-blue-500 hover:bg-blue-600"
                data-testid="generate-btn"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Generando con IA...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generar Documento
                  </>
                )}
              </Button>

              <p className="text-xs text-zinc-500 text-center">
                Powered by OpenAI GPT-5.2
              </p>
            </CardContent>
          </Card>

          {/* Documents List */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg text-white font-[Manrope]">
                Documentos Generados
              </CardTitle>
              <CardDescription className="text-zinc-400">
                {selectedUseCase 
                  ? `Documentos del caso de uso seleccionado`
                  : 'Selecciona un caso de uso para ver sus documentos'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50 hover:border-zinc-600 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-white font-medium">{doc.title}</p>
                          <div className="flex items-center gap-2 text-xs text-zinc-500">
                            <span>{DOCUMENT_TYPES.find(t => t.id === doc.document_type)?.label}</span>
                            <span>·</span>
                            <span>v{doc.version}</span>
                            <span>·</span>
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(doc.created_at)}</span>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setGeneratedDoc(doc);
                          setViewMode('preview');
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state py-8">
                  <FileText className="empty-state-icon" />
                  <p className="text-zinc-500">
                    {selectedUseCase 
                      ? 'Sin documentos generados'
                      : 'Selecciona un caso de uso'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Documents;
