import React, { useRef, useCallback, useEffect, useState } from 'react';

const RichTextEditor = ({ 
    value, 
    onChange, 
    placeholder = "Enter your text here...", 
    className = "",
    height = "200px" 
}) => {
    const editorRef = useRef(null);
    const [isActive, setIsActive] = useState({});
    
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
            insertOrderedList: document.queryCommandState('insertOrderedList'),
            insertUnorderedList: document.queryCommandState('insertUnorderedList'),
            justifyLeft: document.queryCommandState('justifyLeft'),
            justifyCenter: document.queryCommandState('justifyCenter'),
            justifyRight: document.queryCommandState('justifyRight'),
        });
    }, []);

    // Handle key events
    const handleKeyDown = useCallback((e) => {
        // Handle tab key for indentation
        if (e.key === 'Tab') {
            e.preventDefault();
            execCommand('indent');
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

    return (
        <div className={`rich-text-editor ${className}`}>
            {/* Toolbar */}
            <div className="editor-toolbar">
                <div className="toolbar-group">
                    <ToolbarButton
                        command="bold"
                        icon={<strong>B</strong>}
                        title="Bold"
                        isActive={isActive.bold}
                    />
                    <ToolbarButton
                        command="italic"
                        icon={<em>I</em>}
                        title="Italic"
                        isActive={isActive.italic}
                    />
                    <ToolbarButton
                        command="underline"
                        icon={<u>U</u>}
                        title="Underline"
                        isActive={isActive.underline}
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

                <div className="toolbar-group">
                    <ColorPicker command="foreColor" title="Text Color" />
                    <ColorPicker command="backColor" title="Background Color" />
                </div>

                <div className="toolbar-group">
                    <ToolbarButton
                        command="insertUnorderedList"
                        icon="•"
                        title="Bullet List"
                        isActive={isActive.insertUnorderedList}
                    />
                    <ToolbarButton
                        command="insertOrderedList"
                        icon="1."
                        title="Numbered List"
                        isActive={isActive.insertOrderedList}
                    />
                </div>

                <div className="toolbar-group">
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
                </div>

                <div className="toolbar-group">
                    <ToolbarButton
                        command="formatBlock"
                        icon="❝"
                        title="Quote"
                        value="blockquote"
                    />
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
                </div>

                <div className="toolbar-group">
                    <ToolbarButton
                        command="removeFormat"
                        icon="✗"
                        title="Clear Formatting"
                    />
                </div>
            </div>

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