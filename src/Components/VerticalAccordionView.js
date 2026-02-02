
import React, { useState } from 'react';
import './VerticalAccordion.css';
import { get } from './rest';

const VerticalAccordionView = ({ 
    items, 
    allCourseLessons,
    globalEvents,
    getCompletionStatus,
    onModuleSelect, 
    onChapterSelect, 
    onLessonSelect, 
    onCompletionStatus 
}) => {
    const [activeIndex, setActiveIndex] = useState(null);
    const [selectedModule, setSelectedModule] = useState(null);
    const [selectedChapter, setSelectedChapter] = useState(null);
    const [chapters, setChapters] = useState([]);
    const [lessons, setLessons] = useState([]);

    const handleItemClick = async (index, moduleId) => {
        setActiveIndex((prevIndex) => (prevIndex === index ? null : index));
        setSelectedModule(moduleId);
        onModuleSelect(moduleId);
        await fetchChapters(moduleId);
        onChapterSelect(null);
        onLessonSelect(null);
    };

    const fetchChapters = async (moduleId) => {
        try {
            const response = await get(`coursechapter?courseModule=${moduleId}`);
            setChapters(response.response);
        } catch (error) {
            console.error("Error fetching Chapters:", error);
        }
    };

    const fetchLessons = async (chapterId) => {
        try {
            const response = await get(`lms?courseChapter=${chapterId}`);
            const filteredLessons = response.response.filter(
                lms => lms.courseChapter && lms.courseChapter.id === chapterId
            );
            setLessons(filteredLessons);
        } catch (error) {
            console.error("Error fetching Lessons:", error);
        }
    };

    const handleChapterClick = (chapterId) => {
        onChapterSelect(chapterId);
        setSelectedChapter(chapterId);
        fetchLessons(chapterId);
    };

    const handleLessonClick = (lesson) => {
        onLessonSelect(lesson);
        const isLastLesson = lessons.length > 0 && lesson.id === lessons[lessons.length - 1].id;
        const isLastChapter = selectedChapter === chapters[chapters.length - 1]?.id;
        onCompletionStatus(isLastChapter && isLastLesson);
    };

    return (
        <div className="vertical-accordion-container">
            <div className="vertical-accordion">
                {items.map((item, index) => {
                    const moduleStatus = getCompletionStatus(item.title);
                    
                    return (
                        <div key={index} className="accordion-item">
                            <div
                                className={`accordion-header ${index === activeIndex ? 'active' : ''} ${moduleStatus.completed ? 'completed' : ''}`}
                                onClick={() => handleItemClick(index, item.title)}
                                style={{
                                    backgroundColor: moduleStatus.completed ? '#28a745' : '',
                                    color: moduleStatus.completed ? '#fff' : ''
                                }}
                            >
                                <span>
                                    <small><i className="fa-solid fa-code-commit"></i></small> {item.content}
                                    {moduleStatus.percentage > 0 && (
                                        <small style={{marginLeft: '10px', fontSize: '0.85em'}}>
                                            ({moduleStatus.percentage}%)
                                        </small>
                                    )}
                                </span>
                            </div>
                            {index === activeIndex && (
                                <div className="accordion-content">
                                    {chapters.length > 0 && (
                                        <div className="chapter-list">
                                            {chapters.map((chapter, chapterIndex) => {
                                                const unitStatus = getCompletionStatus(item.title, chapter.id);
                                                
                                                return (
                                                    <div key={chapterIndex}>
                                                        <div
                                                            className={`chapter-item ${unitStatus.completed ? 'completed' : ''}`}
                                                            onClick={() => handleChapterClick(chapter.id)}
                                                            style={{
                                                                backgroundColor: unitStatus.completed ? '#28a745' : '',
                                                                color: unitStatus.completed ? '#fff' : ''
                                                            }}
                                                        >
                                                            <span>
                                                                <small><i className="fa-solid fa-code-commit"></i></small> {chapter.title}
                                                                {unitStatus.percentage > 0 && (
                                                                    <small style={{marginLeft: '10px', fontSize: '0.85em'}}>
                                                                        ({unitStatus.percentage}%)
                                                                    </small>
                                                                )}
                                                            </span>
                                                        </div>
                                                        {selectedChapter === chapter.id && lessons.length > 0 && (
                                                            <div className="lesson-list p-3">
                                                                {lessons.map((lesson, lessonIndex) => {
                                                                    const lessonStatus = getCompletionStatus(null, null, lesson.id);
                                                                    
                                                                    return (
                                                                        <div
                                                                            key={lessonIndex}
                                                                            className={`lesson-item ${lessonStatus.completed ? 'completed' : ''}`}
                                                                            onClick={() => handleLessonClick(lesson)}
                                                                            style={{
                                                                                backgroundColor: lessonStatus.completed ? '#28a745' : '',
                                                                                color: lessonStatus.completed ? '#fff' : ''
                                                                            }}
                                                                        >
                                                                            <span>
                                                                                <small><i className="fa-solid fa-code-commit"></i></small> {lesson.lesson_title}
                                                                                {lessonStatus.completed && (
                                                                                    <i className="fa fa-check" style={{marginLeft: '10px', fontSize: '0.9em'}}></i>
                                                                                )}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default VerticalAccordionView;