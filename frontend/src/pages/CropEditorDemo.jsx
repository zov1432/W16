/**
 * CropEditorDemo - Página de demostración del Crop Editor
 */
import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import CropEditor from '../components/CropEditor';
import { Upload, Image, Video, Smartphone, Square, Monitor, Maximize } from 'lucide-react';

const CropEditorDemo = () => {
  const [showCropEditor, setShowCropEditor] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [croppedResults, setCroppedResults] = useState([]);

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setShowCropEditor(true);
    }
  };

  // Handle crop completion
  const handleCropComplete = (croppedFile, originalFile) => {
    const result = {
      id: Date.now(),
      original: {
        name: originalFile.name,
        size: originalFile.size,
        url: URL.createObjectURL(originalFile)
      },
      cropped: {
        name: croppedFile.name,
        size: croppedFile.size,
        url: URL.createObjectURL(croppedFile)
      }
    };
    
    setCroppedResults(prev => [result, ...prev]);
    setShowCropEditor(false);
    setSelectedFile(null);
  };

  // Handle crop cancel
  const handleCropCancel = () => {
    setShowCropEditor(false);
    setSelectedFile(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎨 Crop Editor Estilo TikTok
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Editor de recorte interactivo con gestos táctiles, proporciones predefinidas 
            y cuadrícula de regla de tercios
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
                <Upload className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg">Gestos Táctiles</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Arrastra, pellizca para zoom y rota con dos dedos de forma libre y continua
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-2">
                <Smartphone className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle className="text-lg">Proporciones</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                TikTok (9:16), Instagram (1:1), YouTube (16:9) y proporción libre
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
                <Image className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle className="text-lg">Compatibilidad</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Funciona con imágenes y videos, generando preview del primer frame
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-2">
                <Video className="w-6 h-6 text-orange-600" />
              </div>
              <CardTitle className="text-lg">UX Avanzada</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Cuadrícula de regla de tercios, botón cancelar y vista previa en tiempo real
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>Probar Crop Editor</CardTitle>
            <CardDescription>
              Selecciona una imagen o video para abrir el editor de recorte
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 w-full max-w-md text-center hover:border-gray-400 transition-colors">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">
                  Selecciona una imagen o video para recortar
                </p>
                <Button 
                  onClick={() => document.getElementById('file-input').click()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Seleccionar archivo
                </Button>
                <input
                  id="file-input"
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {croppedResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Resultados del Crop Editor</CardTitle>
              <CardDescription>
                Comparación entre imágenes originales y recortadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {croppedResults.map((result) => (
                  <div key={result.id} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {/* Original */}
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Original</h4>
                        <div className="relative rounded-lg overflow-hidden bg-gray-200">
                          <img 
                            src={result.original.url} 
                            alt="Original"
                            className="w-full h-40 object-cover"
                          />
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                          {result.original.name} - {Math.round(result.original.size / 1024)}KB
                        </p>
                      </div>

                      {/* Cropped */}
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Recortada</h4>
                        <div className="relative rounded-lg overflow-hidden bg-gray-200">
                          <img 
                            src={result.cropped.url} 
                            alt="Cropped"
                            className="w-full h-40 object-cover"
                          />
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                          {result.cropped.name} - {Math.round(result.cropped.size / 1024)}KB
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Proporciones disponibles */}
        <Card>
          <CardHeader>
            <CardTitle>Proporciones Disponibles</CardTitle>
            <CardDescription>
              El Crop Editor incluye estas proporciones predefinidas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-100 rounded-lg">
                <Smartphone className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="font-medium">TikTok</p>
                <p className="text-sm text-gray-500">9:16</p>
              </div>
              <div className="text-center p-4 bg-gray-100 rounded-lg">
                <Square className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="font-medium">Instagram</p>
                <p className="text-sm text-gray-500">1:1</p>
              </div>
              <div className="text-center p-4 bg-gray-100 rounded-lg">
                <Monitor className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <p className="font-medium">YouTube</p>
                <p className="text-sm text-gray-500">16:9</p>
              </div>
              <div className="text-center p-4 bg-gray-100 rounded-lg">
                <Maximize className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <p className="font-medium">Libre</p>
                <p className="text-sm text-gray-500">Personalizado</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Crop Editor */}
      <CropEditor
        isOpen={showCropEditor}
        onClose={handleCropCancel}
        onCropComplete={handleCropComplete}
        file={selectedFile}
        initialAspectRatio="tiktok"
      />
    </div>
  );
};

export default CropEditorDemo;