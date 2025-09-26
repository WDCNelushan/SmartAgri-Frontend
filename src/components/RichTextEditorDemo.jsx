import React, { useState } from 'react';
import RichTextEditor from '../components/RichTextEditor';
import '../pages/Farmer/FarmerForms.css';

const RichTextEditorDemo = () => {
    const [content, setContent] = useState(`
        <h2>Sample Crop Description</h2>
        <p><strong>Quality:</strong> Premium organic tomatoes grown using sustainable farming practices.</p>
        <p><em>Variety:</em> Cherry tomatoes with exceptional sweetness and rich flavor.</p>
        
        <h3>Key Features:</h3>
        <ul>
            <li><strong>Organic certified</strong> - No harmful pesticides used</li>
            <li><strong>Fresh harvest</strong> - Picked at peak ripeness</li>
            <li><strong>High nutrition</strong> - Rich in vitamins and antioxidants</li>
        </ul>
        
        <h3>Farming Method:</h3>
        <blockquote>
            "Grown using traditional organic farming methods with modern irrigation systems."
        </blockquote>
        
        <p style="text-align: center;"><span style="color: #008a00;">🌱 100% Natural & Fresh 🌱</span></p>
    `);

    const handleContentChange = (value) => {
        setContent(value);
        console.log('Rich text content:', value);
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">Rich Text Editor for Crop Descriptions</h1>
            
            <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                    Crop Description with Rich Text Features:
                </label>
                <RichTextEditor
                    value={content}
                    onChange={handleContentChange}
                    placeholder="Enter your crop description with rich formatting..."
                    height="300px"
                />
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">HTML Output:</h3>
                <pre className="bg-white p-3 rounded border text-sm overflow-auto max-h-40">
                    {content}
                </pre>
            </div>
            
            <div className="mt-4 bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">Features Available:</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <h4 className="font-medium">Text Formatting:</h4>
                        <ul className="list-disc ml-4">
                            <li>Bold, Italic, Underline</li>
                            <li>Headers (H1, H2, H3)</li>
                            <li>Text Colors & Highlights</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-medium">Structure:</h4>
                        <ul className="list-disc ml-4">
                            <li>Bullet Points & Numbered Lists</li>
                            <li>Text Alignment</li>
                            <li>Blockquotes</li>
                            <li>Links</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RichTextEditorDemo;