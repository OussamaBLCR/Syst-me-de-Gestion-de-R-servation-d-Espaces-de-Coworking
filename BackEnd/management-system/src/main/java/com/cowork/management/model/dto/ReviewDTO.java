package com.cowork.management.model.dto;

public class ReviewDTO {
    private Long id;
    private Integer note;
    private String commentaire;
    private String userName;

    public ReviewDTO() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getNote() { return note; }
    public void setNote(Integer note) { this.note = note; }
    public String getCommentaire() { return commentaire; }
    public void setCommentaire(String commentaire) { this.commentaire = commentaire; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
}