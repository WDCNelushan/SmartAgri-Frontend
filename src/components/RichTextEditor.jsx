import React, { useRef, useCallback, useEffect, useState } from 'react';

const RichTextEditor = ({ 
    value, 
    onChange, 
    placeholder = "Enter your text here...", 
    className = "",
    height = "300px" 
}) => {
    const editorRef = useRef(null);
    const [isActive, setIsActive] = useState({});
    const [showFindReplace, setShowFindReplace] = useState(false);
    const [findText, setFindText] = useState('');
    const [replaceText, setReplaceText] = useState('');
    const [fontSize, setFontSize] = useState('3');
    const [fontFamily, setFontFamily] = useState('Arial');
    const [lineHeight, setLineHeight] = useState('1.5');
    const [showMoreOptions, setShowMoreOptions] = useState(false);
    
    // Initialize editor content
    useEffect(() => {
        if (editorRef.current && value !== editorRef.current.innerHTML) {
            editorRef.current.innerHTML = value || '';
        }
    }, [value]);

    // Handle content changes
    const handleInput = useCallback(() => {
        if (editorRef.current && onChange) {
            const content = editorRef.current.innerHTML;
            onChange(content);
        }
    }, [onChange]);

    // Execute formatting commands
    const execCommand = useCallback((command, value = null) => {
        document.execCommand(command, false, value);
        editorRef.current?.focus();
        
        // Update active states
        updateActiveStates();
        handleInput();
    }, [handleInput]);

    // Update active button states
    const updateActiveStates = useCallback(() => {
        setIsActive({
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'),
            strikethrough: document.queryCommandState('strikethrough'),
            subscript: document.queryCommandState('subscript'),
            superscript: document.queryCommandState('superscript'),
            insertOrderedList: document.queryCommandState('insertOrderedList'),
            insertUnorderedList: document.queryCommandState('insertUnorderedList'),
            justifyLeft: document.queryCommandState('justifyLeft'),
            justifyCenter: document.queryCommandState('justifyCenter'),
            justifyRight: document.queryCommandState('justifyRight'),
            justifyFull: document.queryCommandState('justifyFull'),
        });
    }, []);

    // Handle key events
    const handleKeyDown = useCallback((e) => {
        // Handle tab key for indentation
        if (e.key === 'Tab') {
            e.preventDefault();
            execCommand('indent');
        }
        // Handle Ctrl+Z for undo
        if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
            e.preventDefault();
            execCommand('undo');
        }
        // Handle Ctrl+Y or Ctrl+Shift+Z for redo
        if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z')) {
            e.preventDefault();
            execCommand('redo');
        }
        // Handle Ctrl+F for find
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            setShowFindReplace(true);
        }
    }, [execCommand]);

    // Handle selection change to update button states
    useEffect(() => {
        const handleSelectionChange = () => {
            updateActiveStates();
        };

        document.addEventListener('selectionchange', handleSelectionChange);
        return () => document.removeEventListener('selectionchange', handleSelectionChange);
    }, [updateActiveStates]);

    // Toolbar button component
    const ToolbarButton = ({ command, icon, title, isActive: active, value = null }) => (
        <button
            type="button"
            className={`toolbar-btn ${active ? 'active' : ''}`}
            onClick={() => execCommand(command, value)}
            title={title}
            onMouseDown={(e) => e.preventDefault()} // Prevent focus loss
        >
            {icon}
        </button>
    );

    // Color picker component
    const ColorPicker = ({ command, title }) => (
        <div className="color-picker">
            <input
                type="color"
                onChange={(e) => execCommand(command, e.target.value)}
                title={title}
                className="color-input"
            />
        </div>
    );

    // Insert table function
    const insertTable = useCallback(() => {
        const rows = prompt('Number of rows:', '3');
        const cols = prompt('Number of columns:', '3');
        
        if (rows && cols && parseInt(rows) > 0 && parseInt(cols) > 0) {
            let tableHTML = '<table border="1" style="border-collapse: collapse; width: 100%;">';
            for (let i = 0; i < parseInt(rows); i++) {
                tableHTML += '<tr>';
                for (let j = 0; j < parseInt(cols); j++) {
                    tableHTML += '<td style="padding: 8px; border: 1px solid #ddd;">&nbsp;</td>';
                }
                tableHTML += '</tr>';
            }
            tableHTML += '</table>';
            
            execCommand('insertHTML', tableHTML);
        }
    }, [execCommand]);

    // Insert image function
    const insertImage = useCallback(() => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = `<img src="${e.target.result}" style="max-width: 100%; height: auto;" alt="${file.name}">`;
                    execCommand('insertHTML', img);
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    }, [execCommand]);

    // Find and replace functions
    const findNext = useCallback(() => {
        if (findText) {
            window.find(findText);
        }
    }, [findText]);

    const replaceNext = useCallback(() => {
        if (findText && replaceText) {
            const selection = window.getSelection();
            if (selection.toString() === findText) {
                execCommand('insertText', replaceText);
            } else {
                findNext();
            }
        }
    }, [findText, replaceText, findNext, execCommand]);

    const replaceAll = useCallback(() => {
        if (findText && replaceText && editorRef.current) {
            const content = editorRef.current.innerHTML;
            const newContent = content.replace(new RegExp(findText, 'g'), replaceText);
            editorRef.current.innerHTML = newContent;
            handleInput();
        }
    }, [findText, replaceText, handleInput]);

    return (
        <div className={`rich-text-editor ${className}`}>
            {/* Toolbar */}
            <div className="editor-toolbar">
                {/* Font Controls */}
                <div className="toolbar-group" data-label="Font">
                    <select 
                        value={fontFamily}
                        onChange={(e) => {
                            setFontFamily(e.target.value);
                            execCommand('fontName', e.target.value);
                        }}
                        className="font-select"
                        title="Font Family"
                    >
                        <option value="Arial">Arial</option>
                        <option value="Times New Roman">Times New Roman</option>
                        <option value="Helvetica">Helvetica</option>
                        <option value="Georgia">Georgia</option>
                        <option value="Verdana">Verdana</option>
                        <option value="Courier New">Courier New</option>
                    </select>
                    <select 
                        value={fontSize}
                        onChange={(e) => {
                            setFontSize(e.target.value);
                            execCommand('fontSize', e.target.value);
                        }}
                        className="font-size-select"
                        title="Font Size"
                    >
                        <option value="1">8</option>
                        <option value="1">9</option>
                        <option value="2">10</option>
                        <option value="2">11</option>
                        <option value="3">12</option>
                        <option value="4">14</option>
                        <option value="4">16</option>
                        <option value="5">18</option>
                        <option value="6">20</option>
                        <option value="6">22</option>
                        <option value="6">24</option>
                        <option value="7">26</option>
                        <option value="7">28</option>
                        <option value="7">36</option>
                        <option value="7">48</option>
                        <option value="7">72</option>
                    </select>
                </div>

                {/* Basic Formatting */}
                <div className="toolbar-group" data-label="Format">
                    <ToolbarButton
                        command="bold"
                        icon={<strong>B</strong>}
                        title="Bold (Ctrl+B)"
                        isActive={isActive.bold}
                    />
                    <ToolbarButton
                        command="italic"
                        icon={<em>I</em>}
                        title="Italic (Ctrl+I)"
                        isActive={isActive.italic}
                    />
                    <ToolbarButton
                        command="underline"
                        icon={<u>U</u>}
                        title="Underline (Ctrl+U)"
                        isActive={isActive.underline}
                    />
                    <ToolbarButton
                        command="strikethrough"
                        icon={<s>S</s>}
                        title="Strikethrough"
                        isActive={isActive.strikethrough}
                    />
                    <button
                        type="button"
                        className="toolbar-btn dropdown-btn"
                        onClick={() => {
                            const borderStyle = prompt('Border style (solid, dashed, dotted):');
                            if (borderStyle) {
                                execCommand('insertHTML', `<span style="border: 1px ${borderStyle} #000; padding: 2px;">${window.getSelection().toString() || 'Bordered text'}</span>`);
                            }
                        }}
                        title="Text Border"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        ⬜
                    </button>
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={() => {
                            const color = prompt('Shadow color (hex):');
                            if (color) {
                                execCommand('insertHTML', `<span style="text-shadow: 2px 2px 4px ${color};">${window.getSelection().toString() || 'Shadow text'}</span>`);
                            }
                        }}
                        title="Text Shadow"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        🌫️
                    </button>
                </div>

                {/* Script & Special */}
                <div className="toolbar-group" data-label="Effects">
                    <ToolbarButton
                        command="superscript"
                        icon="X²"
                        title="Superscript"
                        isActive={isActive.superscript}
                    />
                    <ToolbarButton
                        command="subscript"
                        icon="X₂"
                        title="Subscript"
                        isActive={isActive.subscript}
                    />
                </div>

                <div className="toolbar-group">
                    <ToolbarButton
                        command="formatBlock"
                        icon="H1"
                        title="Heading 1"
                        value="h1"
                    />
                    <ToolbarButton
                        command="formatBlock"
                        icon="H2"
                        title="Heading 2"
                        value="h2"
                    />
                    <ToolbarButton
                        command="formatBlock"
                        icon="H3"
                        title="Heading 3"
                        value="h3"
                    />
                </div>

                <div className="toolbar-group" data-label="Colors">
                    <ColorPicker command="foreColor" title="Text Color" />
                    <ColorPicker command="backColor" title="Highlight Color" />
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={() => {
                            execCommand('hiliteColor', '#ffff00');
                        }}
                        title="Highlight"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        🖍️
                    </button>
                </div>

                <div className="toolbar-group" data-label="Lists">
                    <button
                        type="button"
                        className="toolbar-btn dropdown-btn"
                        onClick={() => {
                            const style = prompt('Bullet style (•, ◦, ▪, ▫, →):', '•');
                            if (style) {
                                execCommand('insertHTML', `<ul style="list-style-type: none;"><li style="position: relative; padding-left: 20px;">${style} Your text here</li></ul>`);
                            }
                        }}
                        title="Bullet Styles"
                        isActive={isActive.insertUnorderedList}
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        •▼
                    </button>
                    <button
                        type="button"
                        className="toolbar-btn dropdown-btn"
                        onClick={() => {
                            const style = prompt('Numbering style (1, A, a, I, i):', '1');
                            const type = style === 'A' ? 'A' : style === 'a' ? 'a' : style === 'I' ? 'I' : style === 'i' ? 'i' : '1';
                            execCommand('insertHTML', `<ol type="${type}"><li>Your numbered item</li></ol>`);
                        }}
                        title="Numbering Styles"
                        isActive={isActive.insertOrderedList}
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        1▼
                    </button>
                </div>

                {/* Alignment & Spacing */}
                <div className="toolbar-group" data-label="Paragraph">
                    <ToolbarButton
                        command="justifyLeft"
                        icon="⭅"
                        title="Align Left"
                        isActive={isActive.justifyLeft}
                    />
                    <ToolbarButton
                        command="justifyCenter"
                        icon="⭇"
                        title="Align Center"
                        isActive={isActive.justifyCenter}
                    />
                    <ToolbarButton
                        command="justifyRight"
                        icon="⭆"
                        title="Align Right"
                        isActive={isActive.justifyRight}
                    />
                    <ToolbarButton
                        command="justifyFull"
                        icon="≣"
                        title="Justify"
                        isActive={isActive.justifyFull}
                    />
                    <select 
                        value={lineHeight}
                        onChange={(e) => {
                            setLineHeight(e.target.value);
                            execCommand('insertHTML', `<div style="line-height: ${e.target.value};">${window.getSelection().toString() || 'Line spaced text'}</div>`);
                        }}
                        className="line-height-select"
                        title="Line Spacing"
                    >
                        <option value="1.0">1.0</option>
                        <option value="1.15">1.15</option>
                        <option value="1.5">1.5</option>
                        <option value="2.0">2.0</option>
                        <option value="2.5">2.5</option>
                        <option value="3.0">3.0</option>
                    </select>
                </div>

                {/* Indentation */}
                <div className="toolbar-group" data-label="Indent">
                    <ToolbarButton
                        command="outdent"
                        icon="⭰"
                        title="Decrease Indent"
                    />
                    <ToolbarButton
                        command="indent"
                        icon="⭲"
                        title="Increase Indent"
                    />
                </div>

                {/* Insert Options */}
                <div className="toolbar-group" data-label="Insert">
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={() => {
                            const url = prompt('Enter URL:');
                            if (url) {
                                execCommand('createLink', url);
                            }
                        }}
                        title="Insert Link"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        🔗
                    </button>
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={insertImage}
                        title="Insert Image"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        🖼️
                    </button>
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={insertTable}
                        title="Insert Table"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        �
                    </button>
                    <ToolbarButton
                        command="formatBlock"
                        icon="❝"
                        title="Quote"
                        value="blockquote"
                    />
                </div>

                {/* Undo/Redo */}
                <div className="toolbar-group" data-label="History">
                    <ToolbarButton
                        command="undo"
                        icon="↶"
                        title="Undo (Ctrl+Z)"
                    />
                    <ToolbarButton
                        command="redo"
                        icon="↷"
                        title="Redo (Ctrl+Y)"
                    />
                </div>

                {/* Advanced Tools */}
                <div className="toolbar-group" data-label="Tools">
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={() => {
                            const pageBreak = '<div style="page-break-after: always; border-top: 2px dashed #ccc; margin: 20px 0; text-align: center; color: #999; font-size: 12px;">--- Page Break ---</div>';
                            execCommand('insertHTML', pageBreak);
                        }}
                        title="Insert Page Break"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        📄
                    </button>
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={() => {
                            const text = prompt('Enter text for text box:');
                            if (text) {
                                const textBox = `<div style="border: 2px solid #000; padding: 10px; margin: 10px 0; background: #f9f9f9; display: inline-block;">${text}</div>`;
                                execCommand('insertHTML', textBox);
                            }
                        }}
                        title="Insert Text Box"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        ⬜
                    </button>
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={() => setShowFindReplace(!showFindReplace)}
                        title="Find & Replace (Ctrl+F)"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        🔍
                    </button>
                    <button
                        type="button"
                        className="toolbar-btn"
                        onClick={() => {
                            if (editorRef.current) {
                                const content = editorRef.current.innerHTML;
                                const wordCount = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0).length;
                                alert(`Word count: ${wordCount}`);
                            }
                        }}
                        title="Word Count"
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        #️⃣
                    </button>
                    <ToolbarButton
                        command="removeFormat"
                        icon="✗"
                        title="Clear Formatting"
                    />
                </div>
            </div>

            {/* Find & Replace Dialog */}
            {showFindReplace && (
                <div className="find-replace-dialog">
                    <div className="find-replace-content">
                        <div className="find-replace-row">
                            <label>Find:</label>
                            <input
                                type="text"
                                value={findText}
                                onChange={(e) => setFindText(e.target.value)}
                                placeholder="Enter text to find..."
                                className="find-input"
                            />
                            <button onClick={findNext} className="find-btn">Find Next</button>
                        </div>
                        <div className="find-replace-row">
                            <label>Replace:</label>
                            <input
                                type="text"
                                value={replaceText}
                                onChange={(e) => setReplaceText(e.target.value)}
                                placeholder="Enter replacement text..."
                                className="replace-input"
                            />
                            <button onClick={replaceNext} className="replace-btn">Replace</button>
                            <button onClick={replaceAll} className="replace-all-btn">Replace All</button>
                        </div>
                        <button 
                            onClick={() => setShowFindReplace(false)}
                            className="close-find-replace"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}

            {/* Editor */}
            <div
                ref={editorRef}
                className="editor-content"
                contentEditable
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                data-placeholder={placeholder}
                style={{ minHeight: height }}
                suppressContentEditableWarning={true}
            />
        </div>
    );
};

export default RichTextEditor;