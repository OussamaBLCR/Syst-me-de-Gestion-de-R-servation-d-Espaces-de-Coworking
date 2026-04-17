package com.cowork.management.model.entity;

import jakarta.persistence.*;
import java.util.List;
import java.util.ArrayList;

@Entity
@Table(name = "spaces")
public class Space {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

   
    private String type; 

    @Column(length = 1000)
    private String description;

    
    @Column(nullable = false)
    private Double pricePerHour;

    @Column(nullable = false)
    private Integer capacity;

    // Better mapping for collections to avoid database sync issues
    @ElementCollection
    @CollectionTable(name = "space_photos", joinColumns = @JoinColumn(name = "space_id"))
    private List<String> photos = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "space_equipments", joinColumns = @JoinColumn(name = "space_id"))
    private List<String> equipments = new ArrayList<>(); 

    // --- Relationships ---

    @ManyToOne
    @JoinColumn(name = "site_id")
    private Site site; 

    @OneToMany(mappedBy = "space", cascade = CascadeType.ALL)
    private List<Reservation> reservations; 

    @OneToMany(mappedBy = "space", cascade = CascadeType.ALL)
    private List<Review> reviews; 

    // --- Constructors ---

    public Space() {}

    public Space(String name, String type, String description, Double pricePerHour, Integer capacity, Site site) {
        this.name = name;
        this.type = type;
        this.description = description;
        this.pricePerHour = pricePerHour;
        this.capacity = capacity;
        this.site = site;
    }

    // --- Getters & Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    // Added Getter/Setter for type
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Double getPricePerHour() { return pricePerHour; }
    public void setPricePerHour(Double pricePerHour) { this.pricePerHour = pricePerHour; }

    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }

    public List<String> getPhotos() { return photos; }
    public void setPhotos(List<String> photos) { this.photos = photos; }

    public List<String> getEquipments() { return equipments; }
    public void setEquipments(List<String> equipments) { this.equipments = equipments; }

    public Site getSite() { return site; }
    public void setSite(Site site) { this.site = site; }

    public List<Reservation> getReservations() { return reservations; }
    public void setReservations(List<Reservation> reservations) { this.reservations = reservations; }

    public List<Review> getReviews() { return reviews; }
    public void setReviews(List<Review> reviews) { this.reviews = reviews; }
    
    // Helper to get site name for frontend
    public String getSiteName() {
        return site != null ? site.getNom() : null;
    }
}