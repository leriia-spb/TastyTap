package com.fastfood.preorder.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "menu_categories")
public class MenuCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "category_id")
    @JsonProperty("id")
    private Integer categoryId;

    @NotBlank
    @Size(max = 60)
    @Column(name = "category_name", unique = true, nullable = false)
    @JsonProperty("name")
    private String categoryName;

    @Size(max = 255)
    @Column(name = "description")
    private String description;

    public MenuCategory() {}

    public MenuCategory(String categoryName) {
        this.categoryName = categoryName;
    }

    public MenuCategory(String categoryName, String description) {
        this.categoryName = categoryName;
        this.description = description;
    }

    public Integer getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}