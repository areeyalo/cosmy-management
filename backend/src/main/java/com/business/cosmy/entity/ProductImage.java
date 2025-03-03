package com.business.cosmy.entity;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Entity
@Table(name = "CM_PRODUCT_IMAGES")
public class ProductImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "IMAGE_ID")
    private Long imageId;

    @Column(name = "IMAGE_NO")
    private Integer imageNo;

    @Size(max = 500)
    @Column(name = "FILE_NAME")
    private String fileName;
    
    @Size(max = 1000)
    @Column(name = "FILE_PATH")
    private String filePath;

    @Column(name = "IMAGE_HEAD")
    private Integer imageHead;

    @Size(max = 10)
    @Column(name = "COLOR_CODE")
    private String colorCode;

    @Size(max = 10)
    @Column(name = "HEX_COLOR_CODE")
    private String hexColorCode;

    @Column(name = "CREATED_ON")
    private Date createdOn;

    @Size(max = 10)
    @Column(name = "CREATED_BY")
    private String createdBy;

    @Column(name = "CHANGED_ON")
    private Date changedOn;

    @Size(max = 10)
    @Column(name = "CHANGED_BY")
    private String changedBy;

    @Size(max = 1)
    @Column(name = "FLAG_DEL")
    private String flagDel;

    @Column(name = "PRODUCT_ID")
    private Long productId;

}
