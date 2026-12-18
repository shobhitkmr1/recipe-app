import React from 'react';
import style from './recipe.module.css';

const Recipe = ({ title, calories, image }) => {
  const formattedCalories = Number.isFinite(calories)
    ? `${Math.round(calories)} kcal`
    : calories;

  return (
    <div className={style.recipe}>
      <h1>{title}</h1>
      <p>{formattedCalories}</p>
      <img src={image} alt={title || 'Recipe'} />
    </div>
  );
};

export default Recipe;
